import type { ReactNode } from 'react'
import { RollText } from './RollText'

/**
 * Longer rules text written in a little Markdown: ### headings, - lists,
 * | tables |, **bold** and _italic_. Dice in plain text stay tappable.
 */
export function RulesDoc({ text, label }: { text: string; label?: string }) {
  return <>{blocks(text.replace(/\r/g, ''), label)}</>
}

const isSep = (l: string) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l)
const cells = (l: string) =>
  l
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

function blocks(text: string, label?: string): ReactNode[] {
  const lines = text.split('\n')
  const out: ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i++
      continue
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h) {
      const Tag = h[1].length <= 3 ? 'h3' : 'h4'
      out.push(
        <Tag key={i} className="rules-h">
          {inline(h[2].replace(/\*\*/g, ''), label)}
        </Tag>,
      )
      i++
      continue
    }
    if (line.startsWith('|')) {
      const rows: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim())
      const head = rows.length > 1 && isSep(rows[1]) ? cells(rows[0]) : null
      const body = rows.filter((r, n) => !isSep(r) && !(head && n === 0)).map(cells)
      out.push(
        <div key={i} className="table-wrap">
          <table className="rules-table">
            {head && (
              <thead>
                <tr>
                  {head.map((c, n) => (
                    <th key={n}>{inline(c, label)}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((r, n) => (
                <tr key={n}>
                  {r.map((c, m) => (
                    <td key={m}>{inline(c, label)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }
    const bullet = /^([-*•]|\d+\.)\s+/
    if (bullet.test(line)) {
      const ordered = /^\d+\./.test(line)
      const items: string[] = []
      while (i < lines.length && bullet.test(lines[i].trim())) items.push(lines[i++].trim().replace(bullet, ''))
      const List = ordered ? 'ol' : 'ul'
      out.push(
        <List key={i} className="rules-list">
          {items.map((t, n) => (
            <li key={n}>{inline(t, label)}</li>
          ))}
        </List>,
      )
      continue
    }
    out.push(
      <p key={i} className="rules">
        {inline(line, label)}
      </p>,
    )
    i++
  }
  return out
}

/** **bold**, ***bold italic***, _italic_ and *italic*; the rest may hold dice. */
function inline(text: string, label?: string): ReactNode[] {
  return text.split(/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*\*_[^_]+_\*\*|_[^_\s][^_]*_|\*[^*\s][^*]*\*)/).map((chunk, j) => {
    if (j % 2 === 0) return chunk ? <RollText key={j} text={chunk} label={label} /> : null
    if (chunk.startsWith('***') || chunk.startsWith('**_')) return (
      <strong key={j}>
        <em>{chunk.slice(3, -3)}</em>
      </strong>
    )
    if (chunk.startsWith('**')) return <strong key={j}>{chunk.slice(2, -2)}</strong>
    return <em key={j}>{chunk.slice(1, -1)}</em>
  })
}
