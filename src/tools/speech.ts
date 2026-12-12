import { useSyncExternalStore } from 'react'
import { persisted } from './persisted'

/**
 * Read aloud (speech synthesis) and dictation (speech recognition), both built into the phone.
 * Nothing is sent anywhere by this app; on iPhone, dictation is handled by Apple.
 */

export interface SpeechPrefs {
  autoRead: boolean
  rate: number
  /** SOFT_VOICE (a gentle female voice), a chosen voice's voiceURI, or '' for the phone's own default voice. */
  voice: string
}
export const SOFT_VOICE = 'soft'
const DEFAULT_PREFS: SpeechPrefs = { autoRead: false, rate: 1, voice: SOFT_VOICE }
export const speechPrefs = persisted<SpeechPrefs>('dmc.speech', DEFAULT_PREFS, (raw) => {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<SpeechPrefs>
  return {
    autoRead: r.autoRead === true,
    rate: typeof r.rate === 'number' && r.rate >= 0.5 && r.rate <= 2 ? r.rate : 1,
    voice: typeof r.voice === 'string' ? r.voice : SOFT_VOICE,
  }
})

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)
export const canSpeak = () => synth() !== null

/** Drop markdown and dice brackets so the voice reads plain words. */
export function speakable(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_#`>|~]/g, '')
    .replace(/\bd(\d+)\b/g, 'd $1')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Split into pieces of whole sentences, each short enough to read reliably: some browsers stop
 * reading one long utterance part-way through.
 */
export function speechChunks(plain: string, max = 220): string[] {
  const sentences = plain.match(/[^.!?…]+[.!?…]+["'”’)]*\s*|[^.!?…]+$/g) ?? [plain]
  const out: string[] = []
  let cur = ''
  for (const raw of sentences) {
    const sentence = raw.trim()
    if (!sentence) continue
    if (cur && cur.length + sentence.length + 1 > max) {
      out.push(cur)
      cur = ''
    }
    if (sentence.length > max) {
      // A very long sentence: break it at commas or spaces.
      for (const word of sentence.split(/(?<=[,;:])\s+|\s+/)) {
        if (cur && cur.length + word.length + 1 > max) {
          out.push(cur)
          cur = ''
        }
        cur = cur ? `${cur} ${word}` : word
      }
    } else {
      cur = cur ? `${cur} ${sentence}` : sentence
    }
  }
  if (cur) out.push(cur)
  return out
}

/** Voices for the phone's language, best first. */
export function voicesFor(voices: SpeechSynthesisVoice[], lang = navigator.language || 'en-GB'): SpeechSynthesisVoice[] {
  const base = lang.slice(0, 2).toLowerCase()
  const norm = (l: string) => l.replace('_', '-').toLowerCase()
  return voices
    .filter((v) => norm(v.lang).startsWith(base))
    .sort((a, b) => Number(norm(b.lang) === norm(lang)) - Number(norm(a.lang) === norm(lang)) || a.name.localeCompare(b.name))
}

/** Female voices that sound gentle, best first; British ones lead because they suit a tavern. */
const SOFT_NAMES = [
  'serena', 'stephanie', 'kate', 'martha', 'fiona', 'moira', 'libby', 'sonia', 'maisie', 'hazel', 'samantha', 'ava', 'allison',
  'susan', 'karen', 'catherine', 'tessa', 'victoria', 'zoe', 'nicky', 'aria', 'jenny', 'michelle', 'zira', 'emily', 'molly', 'veena',
]
const softRank = (v: SpeechSynthesisVoice) => {
  const n = v.name.toLowerCase()
  const i = SOFT_NAMES.findIndex((name) => new RegExp(`\\b${name}\\b`).test(n))
  if (i >= 0) return i
  return /female|woman/.test(n) ? SOFT_NAMES.length : -1
}

/** The gentlest female voice on the phone for its language, if it has one. Voices on the phone itself come first. */
export function softVoice(voices: SpeechSynthesisVoice[], lang = navigator.language || 'en-GB'): SpeechSynthesisVoice | undefined {
  const norm = (l: string) => l.replace('_', '-').toLowerCase()
  const base = lang.slice(0, 2).toLowerCase()
  const female = voices.filter((v) => norm(v.lang).startsWith(base) && softRank(v) >= 0)
  const score = (v: SpeechSynthesisVoice) =>
    (v.localService ? 0 : 1000) + (/enhanced|premium|natural/i.test(v.name) ? 0 : 100) + (norm(v.lang) === norm(lang) ? 0 : 50) + softRank(v)
  return female.sort((a, b) => score(a) - score(b))[0]
}

/** The voice that will read, and how: the soft voice reads a little slower and warmer. */
export function chosenVoice(s: SpeechSynthesis, prefs: SpeechPrefs): { voice?: SpeechSynthesisVoice; rate: number; pitch: number } {
  if (prefs.voice === SOFT_VOICE) return { voice: softVoice(s.getVoices()), rate: prefs.rate * 0.9, pitch: 1.08 }
  const voice = prefs.voice ? s.getVoices().find((v) => v.voiceURI === prefs.voice) : undefined
  return { voice, rate: prefs.rate, pitch: 1 }
}

// Which text is being read right now, so only that button shows "stop".
let speaking: string | null = null
const listeners = new Set<() => void>()
const setSpeaking = (t: string | null) => {
  speaking = t
  listeners.forEach((l) => l())
}
export const useSpeaking = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => speaking,
    () => null,
  )

// Held here so the browser can't throw the utterances away mid-sentence (which silences them).
let queue: SpeechSynthesisUtterance[] = []
let pendingStart: ReturnType<typeof setTimeout> | null = null
let fallbackTimer: ReturnType<typeof setTimeout> | null = null

export interface SpeakEvents {
  /** Sound has actually started. */
  onStart?: () => void
  onError?: (error: string) => void
}

export function speak(text: string, events: SpeakEvents = {}, useVoice = true) {
  const s = synth()
  if (!s) return
  const plain = speakable(text)
  if (!plain) return
  if (pendingStart) clearTimeout(pendingStart)
  if (fallbackTimer) clearTimeout(fallbackTimer)
  // Safari drops speech queued straight after cancel(), so only cancel when something is playing,
  // and then give it a moment. (Something already playing means speech is unlocked, so the delay is safe.)
  const busy = s.speaking || s.pending
  if (busy) s.cancel()
  const prefs = speechPrefs.get()
  const how = chosenVoice(s, prefs)
  const voice = useVoice ? how.voice : undefined
  const parts = speechChunks(plain)
  // A listed voice that isn't really on the phone can stay silent: fall back to the phone's default voice.
  const fallBack = () => {
    if (voice && !started && speaking === text) speak(text, events, false)
  }
  let started = false
  queue = parts.map((part, i) => {
    const u = new SpeechSynthesisUtterance(part)
    // Without a chosen voice, the phone's default voice for its language reads it.
    u.lang = voice?.lang ?? (navigator.language || 'en-GB')
    if (voice) u.voice = voice
    u.rate = how.rate
    u.pitch = how.pitch
    u.volume = 1
    u.onstart = () => {
      if (!started) {
        started = true
        events.onStart?.()
      }
    }
    u.onend = () => {
      if (i === parts.length - 1 && speaking === text) {
        setSpeaking(null)
        queue = []
      }
    }
    u.onerror = (ev) => {
      if (ev.error === 'interrupted' || ev.error === 'canceled') return
      if (voice && !started) return fallBack()
      events.onError?.(ev.error)
      if (speaking === text) setSpeaking(null)
    }
    return u
  })
  setSpeaking(text)
  const go = () => {
    pendingStart = null
    // Chrome and Safari can be left paused (after the app was in the background); resume first.
    s.resume()
    for (const u of queue) s.speak(u)
    if (voice) fallbackTimer = setTimeout(fallBack, 1500)
  }
  if (busy) pendingStart = setTimeout(go, 150)
  else go()
}

export function stopSpeaking() {
  if (pendingStart) clearTimeout(pendingStart)
  if (fallbackTimer) clearTimeout(fallbackTimer)
  pendingStart = null
  synth()?.cancel()
  queue = []
  setSpeaking(null)
}

/**
 * iPhone only lets a page talk after a tap. Call this from a tap handler so a reply that
 * arrives later can still be read out.
 */
export function unlockSpeech() {
  const s = synth()
  if (!s || s.speaking || s.pending) return
  const u = new SpeechSynthesisUtterance('')
  u.volume = 0
  s.speak(u)
}

// Speech recognition is prefixed in Safari and missing in some browsers.
export interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((ev: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}
type RecognitionCtor = new () => Recognition

export function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}
export const canDictate = () => recognitionCtor() !== null

/** Adds dictated words to the end of what's already typed. */
export const appendText = (current: string, words: string) => (current.trim() ? `${current.replace(/\s+$/, '')} ${words}` : words)
