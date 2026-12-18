import { TopBar } from '../components/TopBar'
import { useLibraryIndex } from '../srd/srd'
import { useRefIcons } from '../srd/icons'

export function Credits() {
  const index = useLibraryIndex().data
  const icons = useRefIcons()
  return (
    <>
      <TopBar back={{ name: 'home' }} title="Credits" />
      <main className="page credits">
        <h2>Rules content</h2>
        <p>
          This work includes material from the System Reference Document 5.2 (“SRD 5.2”) by Wizards of the Coast LLC,
          available at <a href="https://www.dndbeyond.com/srd">https://www.dndbeyond.com/srd</a>. The SRD 5.2 is licensed
          under the Creative Commons Attribution 4.0 International License, available at{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/legalcode">https://creativecommons.org/licenses/by/4.0/legalcode</a>.
        </p>
        <p>
          This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast
          LLC and available at{' '}
          <a href="https://dnd.wizards.com/resources/systems-reference-document">
            https://dnd.wizards.com/resources/systems-reference-document
          </a>
          . The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/legalcode">https://creativecommons.org/licenses/by/4.0/legalcode</a>.
        </p>
        <p className="muted">
          The monster, spell, condition and magic item text was converted to the app's format and shortened in places
          (for example, legendary action headers are left out). Shape-changers that the source lists once per form are
          shown as one stat block. The monsters marked “2014 rules” come from SRD 5.1. DM Companion is not affiliated with or endorsed by
          Wizards of the Coast.
        </p>

        <h2>The full rules (SRD 5.2.1)</h2>
        <p>
          The Rules section includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC,
          available at <a href="https://www.dndbeyond.com/srd">https://www.dndbeyond.com/srd</a>, licensed under the Creative Commons
          Attribution 4.0 International License (<a href="https://creativecommons.org/licenses/by/4.0/legalcode">https://creativecommons.org/licenses/by/4.0/legalcode</a>).
          The text came from the community Markdown conversion at{' '}
          <a href="https://github.com/downfallx/dnd-5e-srd-markdown">github.com/downfallx/dnd-5e-srd-markdown</a> (also CC-BY-4.0); it was split into
          pages, and its tables reformatted, for this app.
        </p>

        <h2>The artifacts</h2>
        <p>The artifacts marked “DM Companion originals” were written for this app and don’t come from any published book.</p>

        <h2>The extra library</h2>
        <p>
          The extra monsters, spells, magic items, feats, species and backgrounds marked with any other source come from{' '}
          <a href="https://open5e.com">Open5e</a>, which collects openly licensed fifth edition material. They were converted to the app’s
          format. They are not official Dungeons &amp; Dragons content, and their publishers do not endorse this app. Each entry names its
          source; the sources are:
        </p>
        {!index ? (
          <p className="muted">Loading the list of sources…</p>
        ) : (
          <ul className="credit-sources">
            {index.sources.map((s) => (
              <li key={s.key}>
                <strong>{s.name}</strong>
                {s.publisher && ` (${s.publisher})`}
                {s.author && `, by ${s.author}`}. Licence: {s.licenses.join(' and ')}.
                {s.link && (
                  <>
                    {' '}
                    <a href={s.link}>{s.link}</a>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="muted">
          Material under the Creative Commons Attribution 4.0 licence is used under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/legalcode">its terms</a>. Material under the Open Game License is Open Game
          Content: all of the library text from those sources is Open Game Content as defined in section 1(d) of the License below, and no
          Product Identity is used.
        </p>
        {index && (
          <>
            <h3>Open Game License</h3>
            <pre className="license">
              {index.ogl.replace(/\n?END OF LICENSE\s*$/, '')}
              {'\n'}
              {index.sources
                .filter((s) => s.copyright)
                .map((s) => s.copyright!)
                .join('\n')}
              {'\nEND OF LICENSE'}
            </pre>
          </>
        )}

        <h2>Data files</h2>
        <p>
          The SRD text was taken from the <a href="https://github.com/5e-bits/5e-database">5e-database</a> project, used
          under the MIT License:
        </p>
        <pre className="license">
          {`MIT License

Copyright (c) [2018-2020] [Adrian Padua, Christopher Ward]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
        </pre>

        <h2>Generators</h2>
        <p className="muted">
          The name, loot, personality and monster-twist tables are original to this app. The species, classes and backgrounds offered when
          making a character are summarized from the SRD 5.2.
        </p>

        <h2>Read aloud and dictation</h2>
        <p className="muted">Reading aloud and the 🎤 button use the voices and dictation built into your phone.</p>

        <h2>Bot DM</h2>
        <p className="muted">
          The scripted Bot DM’s oracle, events, places, rumours, random fights and rules summaries are original to this app (the rules summaries are written in our own words from SRD 5.2). Claude AI mode uses the Anthropic TypeScript SDK
          (Apache License 2.0) with your own API key, which stays on this phone. Scanned character sheets are sent only to the AI you chose (Claude, or your own computer) and are not kept.
        </p>

        <h2>Reference pictures</h2>
        <p className="muted">
          The pictures in the reference are icons from <a href="https://game-icons.net">game-icons.net</a>, under the{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/">Creative Commons Attribution 3.0</a> licence. Icons made by{' '}
          {icons ? icons.authors.join(', ') : 'Lorc, Delapouite and others'}. The app picks one for each entry; each entry’s page names its
          icon and who made it.
        </p>

        <h2>Reading character sheets offline</h2>
        <p className="muted">
          The offline sheet reader uses <a href="https://mozilla.github.io/pdf.js/">PDF.js</a> by Mozilla and{' '}
          <a href="https://github.com/naptha/tesseract.js">Tesseract.js</a> with the Tesseract OCR engine and its English language data, all
          under the Apache License 2.0. They run on this phone; nothing is sent anywhere. It knows the layout of the official fifth edition
          character sheet by where its boxes are (the sheet itself is © Wizards of the Coast, who allow it to be photocopied for personal use).
        </p>
      </main>
    </>
  )
}
