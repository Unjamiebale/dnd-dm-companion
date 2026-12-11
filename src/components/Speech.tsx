import { useEffect, useRef, useState } from 'react'
import { type Recognition, canSpeak, recognitionCtor, speak, stopSpeaking, useSpeaking } from '../tools/speech'

export function SpeakButton({ text, label = 'Read aloud' }: { text: string; label?: string }) {
  const now = useSpeaking()
  if (!canSpeak() || !text.trim()) return null
  const on = now === text
  return (
    <button
      type="button"
      className={on ? 'speak-btn on' : 'speak-btn'}
      aria-label={on ? 'Stop reading' : label}
      title={on ? 'Stop reading' : label}
      onClick={() => (on ? stopSpeaking() : speak(text))}
    >
      {on ? '⏹' : '🔊'}
    </button>
  )
}

/** 🎤 button: talk, and the words are added to the box. Hidden where the phone doesn't offer it. */
export function MicButton({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const [on, setOn] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<Recognition | null>(null)
  useEffect(() => () => rec.current?.stop(), [])
  const Ctor = recognitionCtor()
  if (!Ctor) return null

  function start() {
    if (!Ctor) return
    setError(null)
    const r = new Ctor()
    r.lang = navigator.language || 'en-GB'
    r.interimResults = false
    r.continuous = false
    r.onresult = (ev) => {
      const words = Array.from(ev.results)
        .filter((x) => x.isFinal)
        .map((x) => x[0]?.transcript ?? '')
        .join(' ')
        .trim()
      if (words) onText(words)
    }
    r.onerror = (ev) =>
      setError(
        ev.error === 'not-allowed' || ev.error === 'service-not-allowed'
          ? 'Microphone not allowed. Turn on Siri & Dictation, or use the 🎤 on the keyboard.'
          : ev.error === 'no-speech'
            ? 'Didn’t hear anything. Tap 🎤 and speak.'
            : `Dictation stopped (${ev.error}).`,
      )
    r.onend = () => setOn(false)
    rec.current = r
    try {
      r.start()
      setOn(true)
    } catch {
      setError('Dictation isn’t available right now. Use the 🎤 on the keyboard instead.')
    }
  }

  return (
    <>
      <button
        type="button"
        className={on ? 'mic-btn on' : 'mic-btn'}
        aria-label={on ? 'Stop listening' : 'Speak instead of typing'}
        title={on ? 'Stop listening' : 'Speak instead of typing'}
        disabled={disabled}
        onClick={() => (on ? rec.current?.stop() : start())}
      >
        {on ? '⏺' : '🎤'}
      </button>
      {error && <span className="mic-error">{error}</span>}
    </>
  )
}

