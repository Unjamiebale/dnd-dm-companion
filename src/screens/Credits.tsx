import { TopBar } from '../components/TopBar'

export function Credits() {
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
      </main>
    </>
  )
}
