import { type FormEvent, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { removeCampaign, saveCampaign } from '../data/store'
import { navigate } from '../router'
import { NotFound } from '../components/NotFound'
import { errorText, useCampaign } from './common'

export function CampaignEdit({ cid }: { cid?: string }) {
  const { campaign, entities } = useCampaign(cid ?? '')
  const [name, setName] = useState(campaign?.name ?? '')
  const [description, setDescription] = useState(campaign?.description ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (cid && !campaign) return <NotFound what="campaign" />
  const back = cid ? { name: 'campaign' as const, cid } : { name: 'home' as const }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const saved = await saveCampaign({ id: cid, name, description })
      navigate({ name: 'campaign', cid: saved.id }, { replace: true })
    } catch (err) {
      setError(`Could not save: ${errorText(err)}`)
      setBusy(false)
    }
  }

  async function onDelete() {
    if (!campaign) return
    const n = entities.length
    const ok = confirm(
      `Delete “${campaign.name}” and everything in it (${n} entr${n === 1 ? 'y' : 'ies'})?\n\nThis can't be undone unless you have a backup.`,
    )
    if (!ok) return
    setBusy(true)
    try {
      await removeCampaign(campaign.id)
      navigate({ name: 'home' }, { replace: true })
    } catch (err) {
      setError(`Could not delete: ${errorText(err)}`)
      setBusy(false)
    }
  }

  return (
    <>
      <TopBar back={back} title={cid ? 'Edit campaign' : 'New campaign'} />
      <main className="page">
        <form onSubmit={onSave}>
          <div className="field">
            <label className="field-label" htmlFor="c-name">
              Name
            </label>
            <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="The Sunken Crown" autoFocus={!cid} required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="c-desc">
              Description
            </label>
            <textarea
              id="c-desc"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Setting, tone, the big story hook…"
            />
          </div>
          {error && <p className="notice error">{error}</p>}
          <div className="actions sticky">
            <button className="btn" type="submit" disabled={busy}>
              Save
            </button>
            <button className="btn secondary" type="button" onClick={() => navigate(back)} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>

        {campaign && (
          <section className="danger-zone">
            <button className="btn danger" type="button" onClick={onDelete} disabled={busy}>
              Delete campaign
            </button>
          </section>
        )}
      </main>
    </>
  )
}
