import { type Route, type Tab, href, tabOf } from '../router'

const TABS: { tab: Tab; label: string; icon: string; root: Route }[] = [
  { tab: 'campaigns', label: 'Campaigns', icon: '📖', root: { name: 'home' } },
  { tab: 'dice', label: 'Dice', icon: '🎲', root: { name: 'dice' } },
  { tab: 'combat', label: 'Combat', icon: '⚔️', root: { name: 'combat' } },
  { tab: 'ref', label: 'Reference', icon: '📚', root: { name: 'ref', section: 'monsters' } },
  { tab: 'gen', label: 'Generate', icon: '✨', root: { name: 'gen', section: 'names' } },
]

// Last screen seen in each tab, so switching tabs returns to where you were.
const lastHash = new Map<Tab, string>()

export function TabBar({ route }: { route: Route }) {
  const current = tabOf(route)
  lastHash.set(current, location.hash || '#/')
  return (
    <nav className="tabbar" aria-label="Sections">
      {TABS.map((t) => {
        const active = t.tab === current
        // Tapping the tab you're on goes back to its first screen.
        const target = active ? href(t.root) : (lastHash.get(t.tab) ?? href(t.root))
        return (
          <a key={t.tab} href={target} className={active ? 'tab active' : 'tab'} aria-current={active ? 'page' : undefined}>
            <span className="tab-icon" aria-hidden>
              {t.icon}
            </span>
            <span className="tab-label">{t.label}</span>
          </a>
        )
      })}
    </nav>
  )
}
