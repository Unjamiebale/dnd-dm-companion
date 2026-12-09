# D&D DM Companion — Project Plan

Free installable web app (PWA) for iPhone SE. Hosted on GitHub Pages, installed via
Safari → Share → "Add to Home Screen". Runs on one phone at the table, works offline.

## Decisions
- **Platform:** Progressive Web App (no App Store, no Mac, no fees)
- **Bot DM:** Both modes, switchable — offline scripted bot, or Claude AI (user's own API key)
- **Players:** Everyone shares one phone (no server/backend)
- **Code:** GitHub repo, pushed after every change
- **Rules content:** D&D SRD 5.2 (CC-BY-4.0) + original adventures (no copyrighted WotC adventures)

## Stages — each one must be checked off by Ben before the next begins

- [ ] **Stage 0 – Setup:** Node.js + GitHub CLI, project scaffold, git repo, GitHub Pages deploy, blank app on iPhone home screen
- [ ] **Stage 1 – Campaign builder:** campaigns, sessions, locations, NPCs, monsters, encounters, items, notes; saved on-device; export/import backup
- [ ] **Stage 2 – DM toolkit:** dice roller, initiative/combat tracker (HP, conditions), SRD monster/spell reference, name & loot generators
- [ ] **Stage 3 – Premade campaigns (human DM):** 1–2 original adventures with a guided scene-by-scene runner
- [ ] **Stage 4 – Party & characters:** player characters, stats, inventory, party overview
- [ ] **Stage 5 – Bot DM:** scripted offline mode + Claude AI mode (switchable), wired into dice/combat/characters
- [ ] **Stage 6 – Polish:** SE small-screen layout, tavern theme, offline checks, backups
