---
name: single-html-file
description: >-
  Use when the user asks to create a standalone HTML page, visual summary,
  report, triage board, diagram, or shareable mockup in a single self-contained
  HTML file.
---

# Single HTML File Design

Generate a single, self-contained `.html` file with no build step and no local
asset dependencies so it can be opened directly in any browser or shared as one
file.

## Stack & Styling

- Load Tailwind CSS via `<script src="https://cdn.tailwindcss.com"></script>`.
- Load `Inter` (and `JetBrains Mono` when displaying code/identifiers) from
  Google Fonts and apply `Inter` to `body`.
- **Dark mode by default:** Always design and style in dark mode (`<html class="dark">`,
  `color-scheme: dark`, deep neutral surfaces like `zinc-950`/`zinc-900`, subtle
  `zinc-800` borders, crisp light text, and muted translucent accent pills)
  unless the user explicitly asks for light mode.
- Keep layouts minimal, scannable, and executive-ready: clear hierarchy,
  generous whitespace, responsive grids/cards, and zero visual clutter.

## Output Location

- **Default:** Write the file to a temporary directory (e.g., `/tmp/<slug>.html`)
  so it does not pollute the current working repository.
- **Project / workspace output:** If the user explicitly asks to save it in the
  current working directory, a specific path, or as a workspace artifact, write
  it there instead.

## Preview Behavior

- Do **not** automatically open `terminal-browser` when only this skill is
  invoked — create the file and return its clickable path.
- If the user also invokes `terminal-browser` or asks for a side-by-side
  preview, follow the `terminal-browser` skill (`../terminal-browser/SKILL.md`)
  to open the generated file.
