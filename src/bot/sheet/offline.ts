import { type ScanResult, type SheetFile, sheetToCharacter } from '../scan'
import { type SheetValues, circleFilled, classicToAnswer, findPage, looksClassic, readClassicPicture, wordsToValues } from './classic'
import { CLASSIC_PAGES } from './classicLayout'
import { browserOcr, fileGray } from './ocr'
import { canvasGray, openPdf, pdfBoxes, pdfWords, renderPage } from './pdf'

/**
 * The offline reader: no AI, no internet. It knows the official 5e character sheet (the classic
 * three pages from Wizards of the Coast), as a filled-in PDF, a printed PDF, or a photo.
 */
export async function scanOffline(files: SheetFile[], status: (text: string) => void): Promise<ScanResult> {
  const values: SheetValues = {}
  const pages = new Set<number>()
  const ocr = browserOcr(status)
  const add = (v: SheetValues, page?: number) => {
    for (const [k, x] of Object.entries(v)) if (values[k] === undefined || values[k] === '' || values[k] === false) values[k] = x
    if (page !== undefined) pages.add(page)
  }

  for (const [i, f] of files.entries()) {
    const which = files.length > 1 ? ` (file ${i + 1} of ${files.length})` : ''
    if (f.kind === 'pdf') {
      status(`Opening the PDF${which}…`)
      const doc = await openPdf(f.data)
      // A filled-in fillable sheet: the boxes say exactly what was typed.
      const boxes = await pdfBoxes(doc)
      if (looksClassic(boxes)) {
        add(boxes, 0)
        for (let p = 1; p < Math.min(doc.numPages, 3); p++) pages.add(p)
        continue
      }
      for (let p = 1; p <= Math.min(doc.numPages, 6); p++) {
        // A printed sheet saved as PDF: its text is there, just not in boxes.
        const found = findPage(await pdfWords(doc, p))
        const { canvas, scale } = await renderPage(doc, p, found ? 1600 : 2200)
        if (found) {
          add(wordsToValues(await pdfWords(doc, p), found.page, found.h), found.page)
          if (found.page === 0) {
            const gray = canvasGray(canvas)
            const h = found.h.map((x, j) => (j < 6 ? x * scale : x))
            for (const [name, kind, ...box] of CLASSIC_PAGES[0].fields) if (kind === 'c') values[name] = circleFilled(gray, h, box)
          }
          continue
        }
        // A scanned sheet: read the picture.
        status(`Reading page ${p} of the PDF${which}…`)
        const r = await readClassicPicture(canvasGray(canvas), ocr, (d, t) => status(`Reading page ${p} of the PDF${which}… ${Math.round((d / t) * 100)}%`))
        if (r) add(r.values, r.page)
      }
    } else {
      status(`Looking at photo ${i + 1}…`)
      const r = await readClassicPicture(await fileGray(f.mediaType, f.data), ocr, (d, t) => status(`Reading photo ${i + 1}${which ? ` of ${files.length}` : ''}… ${Math.round((d / t) * 100)}%`))
      if (r) add(r.values, r.page)
    }
  }

  if (!pages.size) {
    throw new Error(
      'The offline reader couldn’t find the official 5e character sheet in that. It only knows that sheet (typed or printed, not handwriting). For other sheets, use a local AI or your Claude key (Bot DM settings).',
    )
  }
  if (!pages.has(0)) throw new Error('That looks like page 2 or 3 of the official sheet. Add the first page (with the ability scores) too.')
  const written = Object.values(values).filter((v) => typeof v === 'string' && v.trim()).length
  if (written < 3) throw new Error('That’s the official sheet, but it looks empty: nothing typed or printed in its boxes could be read. (Handwriting needs an AI reader.)')
  const r = sheetToCharacter(classicToAnswer(values))
  const missing = [1, 2].filter((p) => !pages.has(p)).map((p) => (p === 1 ? 'page 2 (backstory)' : 'page 3 (spells)'))
  const tip = missing.length && files.some((f) => f.kind === 'image') ? ` Add photos of ${missing.join(' and ')} if the sheet has them.` : ''
  return { ...r, unreadable: `${r.unreadable}${tip}`.trim() }
}
