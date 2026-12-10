import type { ReactNode } from 'react'
import { type Route, href } from '../router'

export function TopBar({ back, title, action }: { back?: Route | null; title: string; action?: ReactNode }) {
  return (
    <header className="topbar">
      <div className="topbar-side">
        {back && (
          <a className="back" href={href(back)} aria-label="Back">
            ‹ Back
          </a>
        )}
      </div>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-side right">{action}</div>
    </header>
  )
}
