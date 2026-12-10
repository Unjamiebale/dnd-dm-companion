import type { ReactNode } from 'react'
import { rollFromText } from '../tools/rolls'

// Finds things worth rolling inside rules text:
//   "12 (2d6 + 5)"     damage            → rolls 2d6+5
//   "Attack Roll: +9"  attack            → rolls 1d20+9
//   "+12 to hit"       spell attack      → rolls 1d20+12
//   "5d10"             any other dice    → rolls them
const PATTERN =
  /(\d+ \((\d+d\d+(?:\s?[+−-]\s?\d+)?)\))|(Attack Roll: )([+−-]\d+)|([+−-]\d+)( to hit)|\b(\d*d\d+(?:\s?[+−-]\s?\d+)?)\b/g


const toD20 = (mod: string) => `1d20${mod.replace('−', '-')}`

function RollButton({ expr, label, children }: { expr: string; label?: string; children: string }) {
  return (
    <button type="button" className="rollable" onClick={() => rollFromText(expr, label)}>
      {children}
    </button>
  )
}

/** Rules text with every dice expression turned into a button. `label` names the rolls, e.g. "Bite". */
export function RollText({ text, label }: { text: string; label?: string }) {
  const out: ReactNode[] = []
  let last = 0
  let key = 0
  for (const m of text.matchAll(PATTERN)) {
    out.push(text.slice(last, m.index))
    last = m.index + m[0].length
    if (m[1]) {
      out.push(<RollButton key={key++} expr={m[2]} label={label && `${label}: damage`}>{m[1]}</RollButton>)
    } else if (m[3]) {
      out.push(m[3], <RollButton key={key++} expr={toD20(m[4])} label={label && `${label}: attack`}>{m[4]}</RollButton>)
    } else if (m[5]) {
      out.push(<RollButton key={key++} expr={toD20(m[5])} label={label && `${label}: attack`}>{m[5]}</RollButton>, m[6])
    } else {
      out.push(<RollButton key={key++} expr={m[7]} label={label}>{m[7]}</RollButton>)
    }
  }
  out.push(text.slice(last))
  return <>{out}</>
}
