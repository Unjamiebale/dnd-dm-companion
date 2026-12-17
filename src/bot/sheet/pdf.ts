import type { Gray, SheetValues, Word } from './classic'

/** Reading PDFs on the phone with pdf.js, loaded only when a PDF is picked. */

type PdfLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs')
export type PdfDoc = Awaited<ReturnType<PdfLib['getDocument']>['promise']>

let lib: Promise<PdfLib> | null = null
function pdfjs(): Promise<PdfLib> {
  lib ??= (async () => {
    const [m, worker] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
    m.GlobalWorkerOptions.workerSrc = worker.default
    return m
  })().catch((err) => {
    lib = null
    throw err
  })
  return lib
}

export function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function openPdf(base64: string): Promise<PdfDoc> {
  const m = await pdfjs()
  try {
    return await m.getDocument({ data: fromBase64(base64), verbosity: 0 }).promise
  } catch (err) {
    if (err instanceof Error && err.name === 'PasswordException') throw new Error('That PDF has a password. Save a copy without one and try again.')
    throw new Error('Couldn’t open that PDF.')
  }
}

/** The PDF's fillable boxes and what's typed in them. */
export async function pdfBoxes(doc: PdfDoc): Promise<SheetValues> {
  const out: SheetValues = {}
  for (let p = 1; p <= Math.min(doc.numPages, 10); p++) {
    const page = await doc.getPage(p)
    for (const a of (await page.getAnnotations()) as { fieldName?: string; fieldType?: string; checkBox?: boolean; radioButton?: boolean; fieldValue?: unknown }[]) {
      if (!a.fieldName) continue
      const name = a.fieldName.trim()
      if (a.checkBox) out[name] = typeof a.fieldValue === 'string' && a.fieldValue !== 'Off' && a.fieldValue !== ''
      else if (a.fieldType === 'Tx' || a.fieldType === 'Ch') {
        const v = Array.isArray(a.fieldValue) ? a.fieldValue.join(', ') : typeof a.fieldValue === 'string' ? a.fieldValue : ''
        if (v.trim() && !(name in out && String(out[name]).trim())) out[name] = v
      }
    }
  }
  return out
}

/** The printed words on a page, in points from the top-left, split into single words. */
export async function pdfWords(doc: PdfDoc, pageNo: number): Promise<Word[]> {
  const page = await doc.getPage(pageNo)
  const [, , , H] = page.view
  const words: Word[] = []
  for (const it of (await page.getTextContent()).items) {
    if (!('str' in it) || !it.str.trim()) continue
    const [x, y] = it.transform.slice(4) as number[]
    const h = Math.abs(it.transform[3] as number) || it.height
    const per = it.width / it.str.length
    let i = 0
    for (const w of it.str.split(' ')) {
      if (w) words.push({ text: w, x0: x + i * per, y0: H - y - h, x1: x + (i + w.length) * per, y1: H - y })
      i += w.length + 1
    }
  }
  return words
}

/** All the text in the PDF, boxes first, for an AI to read alongside the pictures. */
export async function pdfText(doc: PdfDoc): Promise<string> {
  const boxes = Object.entries(await pdfBoxes(doc))
    .filter(([, v]) => v !== false && String(v).trim())
    .map(([k, v]) => `${k}: ${v === true ? 'ticked' : v}`)
  const pages: string[] = []
  const { joinWords } = await import('./classic')
  for (let p = 1; p <= Math.min(doc.numPages, 6); p++) pages.push(joinWords(await pdfWords(doc, p)))
  return [boxes.length ? `Filled-in boxes:\n${boxes.join('\n')}` : '', pages.join('\n\n')].filter(Boolean).join('\n\n').slice(0, 20000)
}

/** Draw a page, with its filled-in boxes, as a picture about `maxSide` pixels on its longest side. */
export async function renderPage(doc: PdfDoc, pageNo: number, maxSide = 2000): Promise<{ canvas: HTMLCanvasElement; scale: number }> {
  const m = await pdfjs()
  const page = await doc.getPage(pageNo)
  const base = page.getViewport({ scale: 1 })
  const scale = maxSide / Math.max(base.width, base.height)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(viewport.width)
  canvas.height = Math.round(viewport.height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This phone couldn’t draw the PDF.')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvas, canvasContext: ctx, viewport, annotationMode: m.AnnotationMode.ENABLE }).promise
  return { canvas, scale }
}

/** A canvas as greyscale. */
export function canvasGray(canvas: HTMLCanvasElement): Gray {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This phone couldn’t prepare the picture.')
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const out = new Uint8Array(canvas.width * canvas.height)
  for (let i = 0, j = 0; j < out.length; i += 4, j++) out[j] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8
  return { data: out, w: canvas.width, h: canvas.height }
}
