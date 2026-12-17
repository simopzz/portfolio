---
title: tegakko
order: 2
drawingTitle: Ports and adapters
stack: TypeScript · Svelte 5 · Vite · IndexedDB · Cloudflare Workers · Claude
links:
  - label: Live app
    href: https://tegakko.pedra89.workers.dev
  - label: Repository
    href: https://github.com/simopzz/tegakko
---

A Japanese handwriting-practice app for kana and the kanji of JLPT N5 to N1. A prompt appears, you write the character from memory on a pressure-sensitive canvas, then grade it; each session leans toward your weak spots.

Single user, local first, no accounts: progress lives in IndexedDB and exports as JSON. Built as ports and adapters, with the boundary enforced by lint, so the domain never imports an adapter.

Kana can optionally be checked online by Claude. The Cloudflare Worker that serves the app also answers the check, so the API key never reaches the browser. It accepts same-origin requests only and rate-limits each address twice: a per-minute burst limit, and a 24-hour limit kept in a Durable Object keyed by an HMAC of the IP, so no raw address is stored. When the check is unavailable, you grade yourself.
