# Cyber Club — Raghu Engineering College

A responsive React / TypeScript website with a simulated Linux navigation terminal, layered hero parallax, cursor-tracking eyes, an interactive domain network, educational tools, five local training challenges, events, team profiles, and a demo contact form.

## Run

Use Node.js 22.13 or later. Run `npm ci`, then `npm run dev`. Open the local URL printed by the server. `npm run build` creates the production build. `npx tsc --noEmit` checks TypeScript.

## Content editing

- `src/data/club.ts`: introduction, vision, mission, objectives, and contact links.
- `src/data/events.ts`: event dates, venues, artwork, descriptions, and status. Dates and official participation are deliberately unconfirmed.
- `src/data/team.ts`: coordinator names, departments, roles, years, photos, and LinkedIn links.
- `src/data/tools.ts`: educational tool descriptions.
- `src/data/missions.ts`: local practice questions, answers, hints, and XP.
- `src/CyberSite.tsx`: identity header and page composition. Replace the explicit LOGO placeholder with the approved club logo when ready.
- `app/globals.css`: centralized colors, typography, responsive layouts, and reduced-motion handling.

The current club name is a descriptive placeholder; no final brand identity is assumed. Artwork is generated, converted to WebP, and stored in `public/hacker.webp`. The aligned pupil overlays are separate from the image.

## Behavior and safety

The terminal parses an allowlist of commands and never executes operating-system commands. It supports directories, help, history, autocomplete, Escape, and touch shortcuts. Mission progress stays in localStorage on this browser; it is a learning simulation with client-visible answers, not a competitive scoring system. The contact form validates locally and explicitly reports that no message is sent or stored.

Before enabling real contact submissions, add a server endpoint, server-side validation, rate limiting, and appropriate abuse protection. Keep secrets server-side. Sound is off by default. Reduced-motion and touch users receive lighter effects; normal text selection and native focus remain available.

## Validation

TypeScript and production build are checked before delivery. Browser interaction and visual QA have not been requested or performed. Optional WebMCP navigation is feature-detected; validation in a supporting browser is unavailable in this session.
