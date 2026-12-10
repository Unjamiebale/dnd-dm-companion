import { TopBar } from './TopBar'

export function NotFound({ what }: { what: string }) {
  return (
    <>
      <TopBar back={{ name: 'home' }} title="Not found" />
      <main className="page">
        <p className="empty">This {what} no longer exists. It may have been deleted.</p>
      </main>
    </>
  )
}
