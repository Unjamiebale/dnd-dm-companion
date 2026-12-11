import { useState } from 'react'
import { NotFound } from '../components/NotFound'
import { TopBar } from '../components/TopBar'
import { type SheetFile, readSheetFile, scanWithClaude, scanWithLocal } from '../bot/scan'
import { CLAUDE_MODELS, botSettings } from '../bot/store'
import { setDraft } from '../data/draft'
import { href, navigate } from '../router'
import { errorText, useCampaign } from './common'

/** Which AI will read the sheet: the Bot DM's mode if it can, otherwise whichever is set up. */
function reader(s: ReturnType<typeof botSettings.get>) {
  const claude = s.claudeKey.trim() ? { kind: 'claude' as const, label: CLAUDE_MODELS.find((m) => m.id === s.claudeModel)?.label ?? s.claudeModel } : null
  const local = s.localUrl.trim() && s.localModel.trim() ? { kind: 'local' as const, label: `your local AI (${s.localModel})` } : null
  if (s.mode === 'local' && local) return local
  return claude ?? local
}

export function ScanSheet({ cid }: { cid: string }) {
  const { campaign } = useCampaign(cid)
  const settings = botSettings.use()
  const [files, setFiles] = useState<SheetFile[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  if (!campaign) return <NotFound what="campaign" />
  const ai = reader(settings)

  async function add(list: FileList | null) {
    if (!list?.length) return
    setError(null)
    setBusy('Preparing…')
    try {
      const read: SheetFile[] = []
      for (const f of Array.from(list)) read.push(await readSheetFile(f))
      setFiles((prev) => [...prev, ...read].slice(0, 6))
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  async function scan() {
    if (!ai || !files.length) return
    setError(null)
    setBusy(`Reading the sheet with ${ai.label}… this can take a minute.`)
    try {
      const r =
        ai.kind === 'claude'
          ? await scanWithClaude(settings.claudeKey, settings.claudeModel, files)
          : await scanWithLocal(settings.localUrl, settings.localModel, files)
      const check = r.unreadable ? `\n\nCHECK (the scan wasn’t sure about): ${r.unreadable}` : ''
      setDraft({ kind: 'character', name: r.name, fields: { ...r.fields, notes: `${String(r.fields.notes ?? '')}${check}`.trim() } })
      navigate({ name: 'entityNew', cid, kind: 'character' })
    } catch (err) {
      setError(errorText(err))
      setBusy(null)
    }
  }

  return (
    <>
      <TopBar back={{ name: 'list', cid, kind: 'character' }} title="Scan a sheet" />
      <main className="page scan">
        <p>
          Take a photo of a character sheet (any layout, even handwritten), or pick a PDF, and the app fills in a new character for you to
          check before saving.
        </p>

        {!ai ? (
          <p className="notice error">
            Reading sheets needs an AI. Add your Claude API key, or set up a local AI that can see pictures, in{' '}
            <a href={href({ name: 'botSettings' })}>Bot DM settings</a>. You can still <a href={href({ name: 'entityNew', cid, kind: 'character' })}>type a character in</a>.
          </p>
        ) : (
          <p className="hint">
            It will be read by {ai.label}.{' '}
            {ai.kind === 'claude'
              ? 'The pictures go to Anthropic with your key; a sheet usually costs a few pence.'
              : 'The pictures go only to your own computer. The model must be one that can see images, and PDFs need a screenshot instead.'}
          </p>
        )}

        <div className="scan-pick">
          <label className="btn">
            📷 Take a photo
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => (void add(e.target.files), (e.target.value = ''))} />
          </label>
          <label className="btn secondary">
            🖼️ Photos or PDF
            <input type="file" accept="image/*,application/pdf,.pdf" multiple hidden onChange={(e) => (void add(e.target.files), (e.target.value = ''))} />
          </label>
        </div>
        <p className="hint">Add every page of the sheet (up to 6). Flat, well-lit and in focus reads best.</p>

        {files.length > 0 && (
          <ul className="scan-files">
            {files.map((f, i) => (
              <li key={i}>
                {f.kind === 'image' ? <img src={`data:${f.mediaType};base64,${f.data}`} alt={`Page ${i + 1}`} /> : <span className="pdf-icon">📄 PDF</span>}
                <span className="scan-name">{f.name}</span>
                <button type="button" className="icon-btn" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        {error && <p className="notice error">{error}</p>}
        {busy && <p className="notice">{busy}</p>}
        <button type="button" className="btn full" disabled={!ai || !files.length || !!busy} onClick={() => void scan()}>
          ✨ Read the sheet
        </button>
      </main>
    </>
  )
}
