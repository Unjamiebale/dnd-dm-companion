import { useSyncExternalStore } from 'react'
import { persisted } from './persisted'

/**
 * Read aloud (speech synthesis) and dictation (speech recognition), both built into the phone.
 * Nothing is sent anywhere by this app; on iPhone, dictation is handled by Apple.
 */

export const speechPrefs = persisted('dmc.speech', { autoRead: false, rate: 1 })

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

export function speak(text: string) {
  const s = synth()
  if (!s) return
  s.cancel()
  const plain = speakable(text)
  if (!plain) return
  const u = new SpeechSynthesisUtterance(plain)
  u.rate = speechPrefs.get().rate
  const voice = s.getVoices().find((v) => v.lang.startsWith(navigator.language.slice(0, 2)) && v.localService)
  if (voice) u.voice = voice
  u.onend = u.onerror = () => {
    if (speaking === text) setSpeaking(null)
  }
  setSpeaking(text)
  s.speak(u)
}

export function stopSpeaking() {
  synth()?.cancel()
  setSpeaking(null)
}

/**
 * iPhone only lets a page talk after a tap. Call this from a tap handler so a reply that
 * arrives later can still be read out.
 */
export function unlockSpeech() {
  const s = synth()
  if (!s || s.speaking) return
  const u = new SpeechSynthesisUtterance(' ')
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
