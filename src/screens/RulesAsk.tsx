import { type FormEvent, useEffect, useState } from 'react'
import { type RulesAnswer, askRules } from '../bot/rulesAsk'
import { excerpt } from '../bot/rulesSearch'
import { RulesDoc } from '../components/RulesDoc'
import { href } from '../router'
import { persisted } from '../tools/persisted'

/** The last few questions, newest first; answers are worked out again on load (it's quick and offline). */
const asked = persisted<string[]>('dmc.rulesAsk', [], (raw) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string').slice(0, 8) : null))

const EXAMPLES = [
  'Can I grapple while raging?',
  'What happens at 0 hit points?',
  'How does cover work?',
  'Can I take two reactions in a round?',
  'How does sneak attack work?',
  'What does Fireball do?',
  'How much can I carry?',
  'What does heavily obscured mean?',
]

export function RulesAsk() {
  const questions = asked.use()
  const [text, setText] = useState('')
  const [answers, setAnswers] = useState<Record<string, RulesAnswer>>({})

  useEffect(() => {
    let live = true
    for (const q of questions) {
      if (answers[q]) continue
      void askRules(q).then((a) => live && setAnswers((prev) => ({ ...prev, [q]: a })))
    }
    return () => {
      live = false
    }
  }, [questions, answers])

  const ask = (q: string) => {
    const t = q.trim()
    if (!t) return
    asked.set([t, ...questions.filter((x) => x !== t)].slice(0, 8))
    setText('')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(text)
  }

  return (
    <section aria-label="Ask the rules">
      <p className="hint">Ask about any rule. I search the whole rulebook (SRD 5.2.1) on your phone, no internet needed, and show you the rule that answers it.</p>
      <form className="ask-form" onSubmit={submit}>
        <input type="search" enterKeyHint="search" placeholder="e.g. Can I attack while prone?" value={text} onChange={(e) => setText(e.target.value)} aria-label="Your rules question" />
        <button type="submit" className="btn" disabled={!text.trim()}>
          Ask
        </button>
      </form>
      {!questions.length && (
        <div className="ask-examples">
          {EXAMPLES.map((q) => (
            <button key={q} type="button" className="chip" onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      {questions.map((q) => (
        <AnswerCard key={q} q={q} a={answers[q]} />
      ))}
      {questions.length > 0 && (
        <button type="button" className="link-btn" onClick={() => asked.set([])}>
          Clear questions
        </button>
      )}
      <p className="hint">For questions about your own game (your party, the story so far), ask the Bot DM inside the campaign: it knows those, and it uses this rulebook too.</p>
    </section>
  )
}

function AnswerCard({ q, a }: { q: string; a: RulesAnswer | undefined }) {
  const [top, ...more] = a?.passages ?? []
  return (
    <article className="card ask-answer">
      <p className="q">{q}</p>
      {!a ? (
        <p className="muted">Looking it up…</p>
      ) : (
        <>
          {a.lookup && (
            <>
              <RulesDoc text={excerpt(a.lookup.text, 900)} label={a.lookup.name} />
              <p>
                <a href={href({ name: 'refItem', section: a.lookup.section, id: a.lookup.id })}>Open {a.lookup.name} ›</a>
              </p>
            </>
          )}
          {a.quick && !a.lookup && (
            <>
              <h3 className="rules-h">Quick answer: {a.quick.title}</h3>
              <p className="rules">{a.quick.text}</p>
            </>
          )}
          {top && !(a.lookup && a.lookup.section !== 'conditions') && (
            <>
              <h3 className="rules-h">
                {a.quick ? 'From the rulebook' : 'The rule'}: {top.section.t}
                {top.sub && ` › ${top.sub}`}
              </h3>
              <RulesDoc text={excerpt(top.text, 900)} label={top.section.t} />
              <p>
                <a href={href({ name: 'refItem', section: 'rules', id: top.section.id })}>Read the full rule ›</a>
              </p>
            </>
          )}
          {!top && !a.quick && !a.lookup && <p className="muted">I couldn’t find a rule for that. Try other words, like the name of the action, condition or spell.</p>}
          {more.length > 0 && (
            <div className="also">
              <span className="muted">Also see:</span>
              {more.map((p) => (
                <a key={p.section.id} href={href({ name: 'refItem', section: 'rules', id: p.section.id })}>
                  {p.section.t}
                  {p.section.p && <span className="muted"> · {p.section.p}</span>}
                </a>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}
