import { type IconSection, iconFor, iconTitle, useRefIcons } from '../srd/icons'

/** An entry's picture on a coloured tile. Draws an empty tile while the icons load, so rows don't jump. */
export function RefIcon({ section, id, tone, big = false }: { section: IconSection; id: string; tone: string; big?: boolean }) {
  const icon = iconFor(useRefIcons(), section, id)
  return (
    <span className={big ? 'ref-icon big' : 'ref-icon'} style={{ '--tone': tone } as React.CSSProperties} aria-hidden="true">
      {icon && (
        <svg viewBox="0 0 512 512" focusable="false">
          <path d={icon.d} />
        </svg>
      )}
    </span>
  )
}

/** "Picture: Dragon head by Lorc, game-icons.net (CC BY 3.0)" */
export function IconCredit({ section, id }: { section: IconSection; id: string }) {
  const icon = iconFor(useRefIcons(), section, id)
  if (!icon) return null
  return (
    <p className="source-note">
      Picture: {iconTitle(icon.name)} by {icon.author}, <a href="https://game-icons.net">game-icons.net</a> (CC BY 3.0)
    </p>
  )
}
