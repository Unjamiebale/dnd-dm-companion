import { useEffect, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { testClaude } from '../bot/claude'
import { baseUrl, blockedAsMixedContent, listLocalModels } from '../bot/local'
import { type BotSettings as Settings, CLAUDE_MODELS, botSettings } from '../bot/store'
import type { BotMode } from '../bot/types'
import { SpeechSettings } from '../components/Speech'
import { useHomeServer } from '../bot/home'

const MODES: { mode: BotMode; title: string; text: string }[] = [
  { mode: 'scripted', title: '📜 Scripted (offline)', text: 'Free and works anywhere. Reads out adventures, offers choices, asks for checks and starts fights. Answers rules, spell, monster and party questions, rolls dice, and has an oracle for the rest. Type “help” to see what it understands.' },
  { mode: 'claude', title: '✨ Claude AI', text: 'A full storyteller that understands anything you type. Needs internet and your own Claude API key (you pay Anthropic for what you use).' },
  { mode: 'local', title: '🖥️ Local AI', text: 'Uses an AI model running on a computer in your home (Ollama or LM Studio). Free, private, no API key; needs the computer on.' },
]

export function BotSettings() {
  const s = botSettings.use()
  const set = (patch: Partial<Settings>) => botSettings.set({ ...s, ...patch })
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [working, setWorking] = useState(false)
  const [models, setModels] = useState<string[]>([])
  const [showKey, setShowKey] = useState(false)
  const home = useHomeServer()
  // Opened from the home server with no address yet: its AI is the obvious one.
  useEffect(() => {
    if (home && !s.localUrl.trim()) botSettings.set({ ...botSettings.get(), localUrl: home.url })
  }, [home, s.localUrl])

  const run = async (job: () => Promise<string>) => {
    setWorking(true)
    setStatus(null)
    try {
      setStatus({ ok: true, text: await job() })
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : String(err) })
    } finally {
      setWorking(false)
    }
  }

  const url = baseUrl(s.localUrl)
  const origin = location.origin

  return (
    <>
      <TopBar back={{ name: 'home' }} title="Bot DM settings" />
      <main className="page">
        <h2 className="section-title">Who runs the game?</h2>
        <div className="mode-list" role="radiogroup" aria-label="Bot DM mode">
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              role="radio"
              aria-checked={s.mode === m.mode}
              className={s.mode === m.mode ? 'mode-card on' : 'mode-card'}
              onClick={() => (set({ mode: m.mode }), setStatus(null))}
            >
              <strong>{m.title}</strong>
              <span>{m.text}</span>
            </button>
          ))}
        </div>
        <p className="hint">You can switch at any time; the story carries on in the new mode.</p>

        {s.mode === 'claude' && (
          <section className="card">
            <h3>Claude AI</h3>
            <label className="field">
              <span className="field-label">Your Anthropic API key</span>
              <input
                type={showKey ? 'text' : 'password'}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="sk-ant-…"
                value={s.claudeKey}
                onChange={(e) => set({ claudeKey: e.target.value.trim() })}
              />
            </label>
            <label className="field check">
              <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
              <span>Show the key</span>
            </label>
            <p className="hint">
              The key is saved on this phone only. It is never put in backups, and it is only ever sent to Anthropic. Anyone holding this phone can use
              it, so set a monthly spending limit in the Claude Console. Get a key at <strong>console.anthropic.com</strong> → API keys.
            </p>
            <label className="field">
              <span className="field-label">Model</span>
              <select value={s.claudeModel} onChange={(e) => set({ claudeModel: e.target.value })}>
                {CLAUDE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="hint">{CLAUDE_MODELS.find((m) => m.id === s.claudeModel)?.note} A typical evening is a few hundred replies.</p>
            <button type="button" className="btn" disabled={working || !s.claudeKey} onClick={() => run(() => testClaude(s.claudeKey, s.claudeModel))}>
              {working ? 'Checking…' : 'Test the key'}
            </button>
            {s.claudeKey && (
              <button type="button" className="btn secondary" onClick={() => (set({ claudeKey: '' }), setStatus(null))}>
                Remove the key
              </button>
            )}
          </section>
        )}

        {s.mode === 'local' && (
          <section className="card">
            <h3>Local AI</h3>
            {home && (
              <div className="notice ok">
                <p>You opened the app from the home server on your computer, so it can use that computer’s AI.</p>
                {baseUrl(s.localUrl) !== baseUrl(home.url) && (
                  <button type="button" className="btn" onClick={() => (set({ localUrl: home.url }), setStatus(null))}>
                    Use this computer’s AI
                  </button>
                )}
              </div>
            )}
            <label className="field">
              <span className="field-label">Address of the computer’s AI server</span>
              <input
                type="url"
                inputMode="url"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="192.168.1.20:11434 or my-pc.tail1234.ts.net"
                value={s.localUrl}
                onChange={(e) => set({ localUrl: e.target.value })}
              />
            </label>
            {url && <p className="hint">The app will call {url}/chat/completions</p>}
            {blockedAsMixedContent(url) && (
              <p className="hint">
                A plain http:// address works in Chrome or Edge on Android or a computer (tap Allow when it asks about your local network). Safari,
                and every browser on iPhone and iPad, blocks it: use the https:// Tailscale address there.
              </p>
            )}
            <button
              type="button"
              className="btn"
              disabled={working || !url}
              onClick={() =>
                run(async () => {
                  const list = await listLocalModels(s.localUrl)
                  setModels(list)
                  if (list.length && !list.includes(s.localModel)) set({ localModel: list[0] })
                  return list.length ? `Connected. Found ${list.length} model${list.length === 1 ? '' : 's'}.` : 'Connected, but the server has no models yet.'
                })
              }
            >
              {working ? 'Connecting…' : 'Connect and find models'}
            </button>
            <label className="field">
              <span className="field-label">Model</span>
              {models.length ? (
                <select value={s.localModel} onChange={(e) => set({ localModel: e.target.value })}>
                  {models.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              ) : (
                <input autoCapitalize="off" spellCheck={false} placeholder="e.g. qwen3-vl:2b" value={s.localModel} onChange={(e) => set({ localModel: e.target.value.trim() })} />
              )}
            </label>
            <p className="hint">Pick a model that supports tool calling, so it can roll dice and run fights in the app. Qwen3-VL (for example qwen3-vl:2b, or qwen3-vl:4b if the computer can manage it) also reads photos of character sheets.</p>
          </section>
        )}

        {status && <p className={status.ok ? 'notice ok' : 'notice error'}>{status.text}</p>}

        {s.mode === 'local' && (
          <details className="card fold">
            <summary>How to set up a local AI (one time)</summary>
            <p>
              This app is served over https. Chrome and Edge (Android or a computer) can talk to the computer’s plain http:// address once you allow
              it; Safari, and every browser on iPhone and iPad, can’t. For those, <strong>Tailscale</strong> (free) gives your computer a private
              https address. Or, easiest on iPhone, the <strong>home server</strong> (step 5) serves this app over plain http from the computer itself.
              Do step 1, then step 5 on its own, or step 2 and then step 3 <em>or</em> step 4.
            </p>
            <h3>1. Install a model server on the computer</h3>
            <p>
              Install <strong>Ollama</strong> from ollama.com. Open a terminal and download a model, for example: <code>ollama pull qwen3-vl:2b</code>
            </p>
            <h3>2. Let this app talk to it</h3>
            <p>
              Set two environment variables on the computer, then quit and restart Ollama. On Windows: Start → “Edit environment variables for your
              account”.
            </p>
            <ul>
              <li>
                <code>OLLAMA_ORIGINS</code> = <code>{origin}</code>
              </li>
              <li>
                <code>OLLAMA_HOST</code> = <code>0.0.0.0</code>
              </li>
            </ul>
            <h3>3. Chrome or Edge: use the plain http:// address</h3>
            <ol>
              <li>
                On the computer, run <code>ipconfig</code> (Windows) and note the IPv4 address, such as <code>192.168.1.20</code>. If Windows asks
                whether Ollama may use private networks, say yes.
              </li>
              <li>
                Type <code>192.168.1.20:11434</code> (with your number) in the address box above and tap <strong>Connect and find models</strong>.
              </li>
              <li>When the browser asks to let this site find and connect to devices on your local network, tap Allow.</li>
            </ol>
            <p className="hint">The phone needs to be on the same Wi-Fi as the computer.</p>
            <h3>4. iPhone, iPad or Safari: give it an https address with Tailscale</h3>
            <ol>
              <li>Install Tailscale on the computer and on this iPhone, and sign in to the same account on both.</li>
              <li>In the Tailscale admin console, under DNS, turn on MagicDNS and HTTPS Certificates.</li>
              <li>
                On the computer, run: <code>tailscale serve --bg 11434</code>
              </li>
              <li>
                It prints an address like <code>https://my-pc.tail1234.ts.net</code>. Type that in the address box above and tap{' '}
                <strong>Connect and find models</strong>.
              </li>
            </ol>
            <h3>5. iPhone over plain http: the home server</h3>
            <p>
              A small program for the computer that serves this app over http on your Wi-Fi and passes its AI calls to Ollama. Nothing else to set
              up: no Tailscale, and step 2 isn’t needed.
            </p>
            <ol>
              <li>
                Install <strong>Node.js</strong> (the LTS version) from nodejs.org.
              </li>
              <li>
                On the computer, download{' '}
                <a href={`${import.meta.env.BASE_URL}home-server/dm-home-server.mjs`} download="dm-home-server.mjs">
                  dm-home-server.mjs
                </a>{' '}
                into a folder of its own (it saves a copy of the app next to itself).
              </li>
              <li>
                Open a terminal in that folder and run <code>node dm-home-server.mjs</code>. If Windows asks whether Node.js may use private
                networks, say yes. Keep the window open while you play.
              </li>
              <li>
                It prints an address like <code>http://my-pc.local:8080</code>. Open it in Safari on the iPhone (same Wi-Fi), then Share → Add to
                Home Screen.
              </li>
              <li>
                In that copy, open Bot DM settings, choose Local AI, and tap <strong>Connect and find models</strong>.
              </li>
            </ol>
            <p className="hint">
              The home copy keeps its own characters and campaigns, separate from the app you installed from the internet. Move them across with
              Backup (export here, import there). Always use the same address, because a different address starts empty. The home copy needs the
              computer on, and doesn’t install for offline play away from home.
            </p>
            <h3>Using LM Studio instead</h3>
            <p>
              In LM Studio’s Developer tab, start the server and turn on <strong>Enable CORS</strong>. It listens on port 1234, so use{' '}
              <code>192.168.1.20:1234</code>, or run <code>tailscale serve --bg 1234</code> instead.
            </p>
            <p className="hint">
              With the home server, run <code>node dm-home-server.mjs --ai http://127.0.0.1:1234</code>.
            </p>
            <p className="hint">Keep the Tailscale app connected on the phone while you play. The computer needs to stay on and awake.</p>
          </details>
        )}
        <h2 className="section-title">🔊 Read aloud</h2>
        <section className="card">
          <p className="muted">The 🔊 buttons and the Bot DM’s “Read aloud” use the phone’s own voices, so they work offline.</p>
          <SpeechSettings />
        </section>
      </main>
    </>
  )
}
