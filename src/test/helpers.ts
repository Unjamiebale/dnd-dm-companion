import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { RollText } from '../components/RollText'

/** The text of every roll button RollText makes for some rules text. */
export function rollFromTextPattern(text: string): string[] {
  const html = renderToStaticMarkup(createElement(RollText, { text }))
  return [...html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1])
}
