# Abdul Ahad — Creative Developer (3D orbital portfolio)

Live: https://abdul-ahad07.github.io/Portfolio/

Vite + React + TypeScript · Three.js + React Three Fiber · Motion · GSAP ScrollTrigger.

## The idea

A glowing core sits in the middle of a ring of 4 project cards in 3D space.
Scrolling turns the ring: each project comes to the front one by one.

- Hero — name, tagline, ring turned slightly, core glowing
- 01 MILI AI — the featured card (links to https://abdul-ahad07.github.io/)
- 02 ElectraMan
- 03 Mashriq by Ahmad
- 04 GenomeLab
- 05 Skills — Web Development, App Development, AI Agents, UI/UX Design
- 06 Contact — WhatsApp / Email

Cards are clickable (hover grows the card). The camera leans with the mouse.

## Files

- `index.html` + `assets/` + `work-*.jpg` — the built site (GitHub Pages serves this)
- `source/` — the Vite project source (`npm install`, `npm run build`)

## Update

- Text, links, project list: `source/src/App.tsx` and `source/src/projects.ts`
- 3D ring, core, camera: `source/src/Scene.tsx`
- `cd source && npm install && npm run build`, then copy `dist/` to the repo root
