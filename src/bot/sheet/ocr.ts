import { type Gray, type Ocr, type Word, joinWords, rotateGray, straighten, tiltOf } from './classic'

/**
 * Text recognition on the phone (tesseract.js). Its files are served by this app from /ocr/ and kept
 * by the offline cache after the first use, so nothing goes to any other server.
 */

type Tess = typeof import('tesseract.js')
type TWorker = Awaited<ReturnType<Tess['createWorker']>>

let ready: Promise<{ worker: TWorker; PSM: Tess['PSM'] }> | null = null
let onStatus: ((text: string) => void) | null = null

export const OCR_DOWNLOAD_MB = 7

function start() {
  ready ??= (async () => {
    const t = await import('tesseract.js')
    const base = new URL(`${import.meta.env.BASE_URL}ocr/`, location.href).href
    const worker = await t.createWorker('eng', t.OEM.LSTM_ONLY, {
      workerPath: `${base}worker.min.js`,
      corePath: base,
      langPath: base.replace(/\/$/, ''),
      gzip: true,
      workerBlobURL: false,
      logger: (m: { status: string; progress: number }) => {
        if (/loading|initializ/i.test(m.status) && m.progress < 1) onStatus?.(`Getting the offline reader ready… ${Math.round(m.progress * 100)}%`)
      },
      errorHandler: () => undefined,
    })
    return { worker, PSM: t.PSM }
  })().catch(() => {
    ready = null
    throw new Error(
      `Couldn’t start the offline reader. The first time, the phone needs internet to download it (about ${OCR_DOWNLOAD_MB} MB); after that it works offline.`,
    )
  })
  return ready
}

function toCanvas(img: Gray): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = img.w
  c.height = img.h
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('This phone couldn’t prepare the picture.')
  const data = ctx.createImageData(img.w, img.h)
  for (let i = 0, j = 0; j < img.data.length; i += 4, j++) {
    data.data[i] = data.data[i + 1] = data.data[i + 2] = img.data[j]
    data.data[i + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
  return c
}

export function browserOcr(status?: (text: string) => void): Ocr & { plain(img: Gray): Promise<string> } {
  onStatus = status ?? null
  return {
    async words(img) {
      const { worker, PSM } = await start()
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT, tessedit_char_whitelist: '' })
      const { data } = await worker.recognize(toCanvas(img), {}, { blocks: true })
      return (data.blocks ?? []).flatMap((b) =>
        b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words.filter((w) => w.confidence > 40).map((w): Word => ({ text: w.text, ...w.bbox })))),
      )
    },
    async text(img, kind) {
      const { worker, PSM } = await start()
      await worker.setParameters({
        tessedit_pageseg_mode: kind === 'block' ? PSM.SINGLE_BLOCK : PSM.SINGLE_LINE,
        tessedit_char_whitelist: kind === 'number' ? '0123456789+-' : '',
      })
      const { data } = await worker.recognize(toCanvas(img), {}, { blocks: true })
      return (data.blocks ?? [])
        .flatMap((b) => b.paragraphs.flatMap((p) => p.lines.map((l) => l.words.filter((w) => w.confidence > 45).map((w) => w.text).join(' '))))
        .join('\n')
    },
    /** All the text on a page, line by line as it is laid out, for an AI that can't see pictures. */
    async plain(img) {
      const { worker, PSM } = await start()
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT, tessedit_char_whitelist: '' })
      const pass = async (g: Gray) => {
        const { data } = await worker.recognize(toCanvas(g), {}, { blocks: true })
        const lines = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
        const words = lines.flatMap((l) => l.words.filter((w) => w.confidence > 40).map((w): Word => ({ text: w.text, ...w.bbox })))
        return { angle: tiltOf(lines.map((l) => l.baseline)), words }
      }
      let r = await pass(img)
      // A tilted photo reads much better straightened first.
      if (Math.abs(r.angle) > 0.026) r = await pass(rotateGray(img, r.angle))
      return joinWords(straighten(r.words, r.angle))
    },
  }
}

/** A photo (as picked) in greyscale. */
export async function fileGray(mediaType: string, base64: string): Promise<Gray> {
  const { fromBase64 } = await import('./pdf')
  const bitmap = await createImageBitmap(new Blob([fromBase64(base64) as BlobPart], { type: mediaType }))
  const c = document.createElement('canvas')
  c.width = bitmap.width
  c.height = bitmap.height
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('This phone couldn’t prepare the picture.')
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const { canvasGray } = await import('./pdf')
  return canvasGray(c)
}
