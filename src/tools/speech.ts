import { useSyncExternalStore } from 'react'
import { persisted } from './persisted'

/**
 * Read aloud (speech synthesis) and dictation (speech recognition), both built into the phone.
 * Nothing is sent anywhere by this app; on iPhone, dictation is handled by Apple.
 */

export interface SpeechPrefs {
  autoRead: boolean
  rate: number
  /** A chosen voice's voiceURI, or '' for the phone's own default voice. */
  voice: string
}
const DEFAULT_PREFS: SpeechPrefs = { autoRead: false, rate: 1, voice: '' }
export const speechPrefs = persisted<SpeechPrefs>('dmc.speech', DEFAULT_PREFS, (raw) => {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<SpeechPrefs>
  return {
    autoRead: r.autoRead === true,
    rate: typeof r.rate === 'number' && r.rate >= 0.5 && r.rate <= 2 ? r.rate : 1,
    voice: typeof r.voice === 'string' ? r.voice : '',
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

export interface SpeakEvents {
  /** Sound has actually started. */
  onStart?: () => void
  onError?: (error: string) => void
}

export function speak(text: string, events: SpeakEvents = {}) {
  const s = synth()
  if (!s) return
  const plain = speakable(text)
  if (!plain) return
  if (pendingStart) clearTimeout(pendingStart)
  // Safari drops speech queued straight after cancel(), so only cancel when something is playing,
  // and then give it a moment. (Something already playing means speech is unlocked, so the delay is safe.)
  const busy = s.speaking || s.pending
  if (busy) s.cancel()
  const prefs = speechPrefs.get()
  const voice = prefs.voice ? s.getVoices().find((v) => v.voiceURI === prefs.voice) : undefined
  const parts = speechChunks(plain)
  let started = false
  queue = parts.map((part, i) => {
    const u = new SpeechSynthesisUtterance(part)
    // Without a chosen voice, the phone's default voice for its language reads it.
    u.lang = voice?.lang ?? (navigator.language || 'en-GB')
    if (voice) u.voice = voice
    u.rate = prefs.rate
    u.pitch = 1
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
  }
  if (busy) pendingStart = setTimeout(go, 150)
  else go()
}

export function stopSpeaking() {
  if (pendingStart) clearTimeout(pendingStart)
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
