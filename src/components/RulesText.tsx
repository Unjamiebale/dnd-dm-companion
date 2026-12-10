import { RollText } from './RollText'

/** Paragraphs of rules text with **bold** run-in headings and tappable dice. */
export function RulesText({ text, label }: { text: string; label?: string }) {
  const paras = text.split(/\n+/).map((p) => p.trim()).filter(Boolean)
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className="rules">
          {p.split(/\*\*(.+?)\*\*/).map((chunk, j) =>
            j % 2 === 1 ? <strong key={j}>{chunk}</strong> : <RollText key={j} text={chunk} label={label} />,
          )}
        </p>
      ))}
    </>
  )
}
