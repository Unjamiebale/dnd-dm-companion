import { RollToast } from './components/RollView'
import { TabBar } from './components/TabBar'
import { useStore } from './data/store'
import { useOnline } from './tools/offline'
import { type Route, useRoute } from './router'
import { AdventureDetail, Adventures } from './screens/Adventures'
import { Backup } from './screens/Backup'
import { CampaignEdit } from './screens/CampaignEdit'
import { CampaignHome } from './screens/CampaignHome'
import { Combat } from './screens/Combat'
import { CombatAdd } from './screens/CombatAdd'
import { Credits } from './screens/Credits'
import { Dice } from './screens/Dice'
import { EntityDetail } from './screens/EntityDetail'
import { EntityEdit } from './screens/EntityEdit'
import { EntityList } from './screens/EntityList'
import { Generate } from './screens/Generate'
import { ScanSheet } from './screens/ScanSheet'
import { Home } from './screens/Home'
import { RefDetail } from './screens/RefDetail'
import { Reference } from './screens/Reference'
import { Outline, Runner } from './screens/Runner'
import { Party } from './screens/Party'
import { BotDm } from './screens/BotDm'
import { BotSettings } from './screens/BotSettings'

/** Edit forms have their own Save bar at the bottom, so they hide the tabs. */
const isForm = (r: Route) => r.name === 'campaignNew' || r.name === 'campaignEdit' || r.name === 'entityNew' || r.name === 'entityEdit'

function Screen({ route }: { route: Route }) {
  // `key` resets form state when moving between two screens of the same type.
  switch (route.name) {
    case 'home':
      return <Home />
    case 'backup':
      return <Backup />
    case 'credits':
      return <Credits />
    case 'campaignNew':
      return <CampaignEdit key="new" />
    case 'campaign':
      return <CampaignHome key={route.cid} cid={route.cid} />
    case 'campaignEdit':
      return <CampaignEdit key={route.cid} cid={route.cid} />
    case 'list':
      if (route.kind === 'character') return <Party key={route.cid} cid={route.cid} />
      return <EntityList key={`${route.cid}/${route.kind}`} cid={route.cid} kind={route.kind} />
    case 'entityNew':
      return <EntityEdit key={`${route.cid}/${route.kind}/new`} cid={route.cid} kind={route.kind} />
    case 'entity':
      return <EntityDetail key={route.id} cid={route.cid} kind={route.kind} id={route.id} />
    case 'entityEdit':
      return <EntityEdit key={`${route.id}/edit`} cid={route.cid} kind={route.kind} id={route.id} />
    case 'dice':
      return <Dice />
    case 'combat':
      return <Combat />
    case 'combatAdd':
      return <CombatAdd />
    case 'ref':
      return <Reference section={route.section} />
    case 'refItem':
      return <RefDetail key={`${route.section}/${route.id}`} section={route.section} id={route.id} />
    case 'gen':
      return <Generate section={route.section} />
    case 'adventures':
      return <Adventures />
    case 'adventure':
      return <AdventureDetail key={route.aid} aid={route.aid} />
    case 'run':
      return <Runner key={route.cid} cid={route.cid} scene={route.scene} />
    case 'outline':
      return <Outline key={route.cid} cid={route.cid} />
    case 'bot':
      return <BotDm key={route.cid} cid={route.cid} />
    case 'botSettings':
      return <BotSettings />
    case 'scan':
      return <ScanSheet key={route.cid} cid={route.cid} />
  }
}

export default function App() {
  const { loaded, error } = useStore()
  const route = useRoute()
  const online = useOnline()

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

  const tabs = !isForm(route)
  return (
    <div className={`app${tabs ? ' with-tabs' : ''}${online ? '' : ' offline'}`}>
      <Screen route={route} />
      <RollToast />
      <div className="dock">
        {!online && (
          <p className="offline-bar" role="status">
            📴 Offline: all works except the AI Bot DM
          </p>
        )}
        {tabs && <TabBar route={route} />}
      </div>
    </div>
  )
}
