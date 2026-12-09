# D&D DM Companion — Project Plan

Free installable web app (PWA) for iPhone SE. Hosted on GitHub Pages, installed via
Safari → Share → "Add to Home Screen". Runs on one phone at the table, works offline.

## Decisions
- **Platform:** Progressive Web App (no App Store, no Mac, no fees)
- **Bot DM:** Three modes, switchable — offline scripted bot, Claude AI (user's own API key), or a local AI running on a computer on the same network
- **Players:** Everyone shares one phone (no server/backend)
- **Code:** GitHub repo, pushed after every change
- **Secrets:** no API keys or credentials ever go in the repo; keys are entered in the app and kept only on the device
- **Sign-in:** a DM lock on the phone (PIN, with Touch ID on the iPhone SE), no accounts or server
- **Rules content:** D&D SRD 5.2 (CC-BY-4.0) + original adventures (no copyrighted WotC adventures)

## Stages — each one must be checked off by Ben before the next begins

- [x] **Stage 0 – Setup:** Node.js + GitHub CLI, project scaffold, git repo, GitHub Pages deploy, blank app on iPhone home screen
- [ ] **Stage 1 – DM sign-in:** lock DM-only screens (secret notes, monster stats, adventure spoilers) so players holding the phone can't peek
  - Set a PIN on first launch; unlock with the PIN, or with Touch ID (the SE's fingerprint button) / Face ID on other phones (passkey, no server)
  - Auto-lock after a set idle time and when the app is closed; a "player view" that stays open while locked
  - Forgotten PIN: "Erase and reset" removes the lock **and wipes DM data** (keeping data would let anyone bypass the lock); restore from a backup afterwards
  - 5 wrong PINs → wait 30s, doubling up to 15 min
  - Note: with no server this is a privacy lock against people at the table, not strong security against someone with the phone and technical skill
- [ ] **Stage 2 – Campaign builder:** campaigns, sessions, locations, NPCs, monsters, encounters, items, notes; saved on-device; export/import backup
- [ ] **Stage 3 – DM toolkit:** dice roller, initiative/combat tracker (HP, conditions), SRD monster/spell reference, name & loot generators
- [ ] **Stage 4 – Premade campaigns (human DM):** 1–2 original adventures with a guided scene-by-scene runner
- [ ] **Stage 5 – Party & characters:** player characters, stats, inventory, party overview
- [ ] **Stage 6 – Bot DM:** scripted offline mode + Claude AI mode + local network AI mode (switchable), wired into dice/combat/characters
  - Local AI: connect to a model server on a PC on the home network (e.g. Ollama or LM Studio) by address; no internet or API key needed
  - Note: the app is served over HTTPS, so Safari will block plain `http://` calls to the PC. The local server needs an HTTPS address (e.g. via Tailscale or a local reverse proxy); setup steps to be worked out in this stage
- [ ] **Stage 7 – Polish:** SE small-screen layout, tavern theme, offline checks, backups
