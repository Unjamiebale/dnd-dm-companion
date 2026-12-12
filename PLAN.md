# D&D DM Companion — Project Plan

Free installable web app (PWA) for iPhone SE. Hosted on GitHub Pages, installed via
Safari → Share → "Add to Home Screen". Runs on one phone at the table, works offline.

## Decisions
- **Platform:** Progressive Web App (no App Store, no Mac, no fees)
- **Bot DM:** Three modes, switchable — offline scripted bot, Claude AI (user's own API key), or a local AI running on a computer on the same network
- **Players:** Everyone shares one phone (no server/backend)
- **Code:** GitHub repo, pushed after every change
- **Secrets:** no API keys or credentials ever go in the repo; keys are entered in the app and kept only on the device
- **Sign-in:** none — no PIN, lock or accounts; anyone holding the phone can open every screen
- **Rules content:** D&D SRD 5.2 (CC-BY-4.0), plus the few SRD 5.1 monsters 5.2 dropped (also CC-BY-4.0), + original adventures (no copyrighted WotC adventures or DMG tables)

## Stages — each one must be checked off by Ben before the next begins

- [x] **Stage 0 – Setup:** Node.js + GitHub CLI, project scaffold, git repo, GitHub Pages deploy, blank app on iPhone home screen
- [x] **Stage 1 – Campaign builder:** campaigns, sessions, locations, NPCs, monsters, encounters, items, notes; saved on-device; export/import backup
- [x] **Stage 2 – DM toolkit:** dice roller, initiative/combat tracker (HP, conditions), SRD monster/spell reference, name & loot generators
- [x] **Stage 3 – Premade campaigns (human DM):** 1–2 original adventures with a guided scene-by-scene runner
- [x] **Stage 4 – Party & characters:** player characters, stats, inventory, party overview
- [x] **Stage 5 – Bot DM:** scripted offline mode + Claude AI mode + local network AI mode (switchable), wired into dice/combat/characters
  - Local AI: connect to a model server on a PC on the home network (e.g. Ollama or LM Studio) by address; no internet or API key needed
  - Note: the app is served over HTTPS, so Safari will block plain `http://` calls to the PC. The local server needs an HTTPS address (e.g. via Tailscale or a local reverse proxy); setup steps (Ollama or LM Studio + `tailscale serve`) are in the app under Bot DM settings
- [ ] **Stage 6 – Polish:** SE small-screen layout, tavern theme, offline checks, backups — *built, waiting for Ben to check off*
  - SE layout: every screen checked at 320 and 375 wide (no sideways scrolling; small tap targets enlarged)
  - Tavern theme: firelight glow, wood planks, brass bars and buttons, parchment read-aloud, all CSS (nothing extra to download)
  - Offline: "Ready to play offline" on Home, an offline strip, and the Bot DM offers the offline bot when there is no signal
  - Backups now include each campaign’s Bot DM story and memory (never the API key or settings)
