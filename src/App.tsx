import { useStore } from './data/store'
import { useRoute } from './router'
import { Backup } from './screens/Backup'
import { CampaignEdit } from './screens/CampaignEdit'
import { CampaignHome } from './screens/CampaignHome'
import { EntityDetail } from './screens/EntityDetail'
import { EntityEdit } from './screens/EntityEdit'
import { EntityList } from './screens/EntityList'
import { Home } from './screens/Home'

export default function App() {
  const { loaded, error } = useStore()
  const route = useRoute()

  if (!loaded) return <main className="page loading">Loading…</main>
  if (error) {
    return (
      <main className="page">
        <p className="notice error">
          Couldn't open the saved data on this phone: {error}. If Safari is in Private Browsing, switch it off and
          reopen the app.
        </p>
      </main>
    )
  }

  // `key` resets form state when moving between two screens of the same type.
  switch (route.name) {
    case 'home':
      return <Home />
    case 'backup':
      return <Backup />
    case 'campaignNew':
      return <CampaignEdit key="new" />
    case 'campaign':
      return <CampaignHome key={route.cid} cid={route.cid} />
    case 'campaignEdit':
      return <CampaignEdit key={route.cid} cid={route.cid} />
    case 'list':
      return <EntityList key={`${route.cid}/${route.kind}`} cid={route.cid} kind={route.kind} />
    case 'entityNew':
      return <EntityEdit key={`${route.cid}/${route.kind}/new`} cid={route.cid} kind={route.kind} />
    case 'entity':
      return <EntityDetail key={route.id} cid={route.cid} kind={route.kind} id={route.id} />
    case 'entityEdit':
      return <EntityEdit key={`${route.id}/edit`} cid={route.cid} kind={route.kind} id={route.id} />
  }
}
