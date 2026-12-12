import { useEffect, useRef, useState } from 'react'
import { type Recognition, SOFT_VOICE, canSpeak, recognitionCtor, softVoice, speak, speechPrefs, stopSpeaking, useSpeaking, voicesFor } from '../tools/speech'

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


const SAMPLE = 'Welcome, adventurers. The fire is warm, the ale is cold, and the dice are ready.'

/** The phone's voices; they load a moment after the page does. */
function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => (canSpeak() ? speechSynthesis.getVoices() : []))
  useEffect(() => {
    if (!canSpeak()) return
    const update = () => setVoices(speechSynthesis.getVoices())
    speechSynthesis.addEventListener('voiceschanged', update)
    update()
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  return voices
}

/** Voice, speed and a test button, so a silent phone can be put right. */
export function SpeechSettings() {
  const prefs = speechPrefs.use()
  const all = useVoices()
  const voices = voicesFor(all)
  const soft = softVoice(all)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error' | 'wait'; text: string } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  if (!canSpeak()) return <p className="muted">This browser can’t read aloud.</p>

  function test() {
    if (timer.current) clearTimeout(timer.current)
    setStatus({ kind: 'wait', text: 'Starting…' })
    let started = false
    speak(SAMPLE, {
      onStart: () => {
        started = true
        setStatus({ kind: 'ok', text: 'Speaking now. If you still hear nothing, check the volume and the silent switch.' })
      },
      onError: (error) =>
        setStatus({
          kind: 'error',
          text:
            error === 'not-allowed'
              ? 'The phone blocked speech. Tap Test voice again.'
              : error === 'voice-unavailable' || error === 'language-unavailable'
                ? 'That voice isn’t on this phone. Pick “Phone’s default voice”, or download it in Settings → Accessibility → Spoken Content → Voices.'
                : `Speech failed (${error}). Try “Phone’s default voice”.`,
        }),
    })
    timer.current = setTimeout(() => {
      if (!started)
        setStatus({
          kind: 'error',
          text:
            'No sound started. On iPhone: turn Silent mode off (the switch on the side, or Control Centre), turn the volume up, and check a voice is downloaded in Settings → Accessibility → Spoken Content → Voices. Then try “Phone’s default voice”.',
        })
    }, 3000)
  }

  return (
    <div className="speech-settings">
      <label className="field">
        <span className="field-label">Voice</span>
        <select value={prefs.voice} onChange={(e) => speechPrefs.set({ ...prefs, voice: e.target.value })}>
          <option value={SOFT_VOICE}>Soft female voice (recommended)</option>
          <option value="">Phone’s default voice</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang}){v.localService ? '' : ' · online'}
            </option>
          ))}
        </select>
      </label>
      {prefs.voice === SOFT_VOICE && (
        <p className="hint">
          {soft
            ? `Using ${soft.name.replace(/\s*\(.*\)/, '')}, read a little slower and warmer.`
            : 'This phone has no female voice for your language yet, so its default voice reads. '}
          {(!soft || !/enhanced|premium/i.test(soft.name)) &&
            ' For the softest sound on iPhone, download Serena or Stephanie (Enhanced): Settings → Accessibility → Spoken Content → Voices → English.'}
        </p>
      )}
      <label className="field">
        <span className="field-label">Speed: {prefs.rate.toFixed(1)}×</span>
        <input type="range" min={0.5} max={1.5} step={0.1} value={prefs.rate} onChange={(e) => speechPrefs.set({ ...prefs, rate: Number(e.target.value) })} />
      </label>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={test}>
          🔊 Test voice
        </button>
        <button
          type="button"
          className="btn small secondary"
          onClick={() => {
            stopSpeaking()
            setStatus(null)
          }}
        >
          ⏹ Stop
        </button>
      </div>
      {status && (
        <p className={status.kind === 'error' ? 'notice error' : status.kind === 'ok' ? 'notice ok' : 'muted'} role="status">
          {status.text}
        </p>
      )}
    </div>
  )
}
