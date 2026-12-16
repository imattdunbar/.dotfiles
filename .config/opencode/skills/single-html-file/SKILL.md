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
  If custom CSS controls base styles, set `tailwind.config = { corePlugins: { preflight: false } }`
  immediately after the script. A late reset can override headings and buttons on tab changes.
- Load `Inter` (and `JetBrains Mono` when displaying code/identifiers) from
  Google Fonts and apply `Inter` to `body`.
- **Dark mode by default:** Always design and style in dark mode (`<html class="dark">`,
  `color-scheme: dark`, deep neutral surfaces like `zinc-950`/`zinc-900`, subtle
  `zinc-800` borders, crisp light text, and muted translucent accent pills)
  unless the user explicitly asks for light mode.
- Keep layouts minimal, scannable, and executive-ready: clear hierarchy,
  generous whitespace, responsive grids/cards, and zero visual clutter.

## Code Blocks

Prefer Highlight.js at export time. Load the required grammars and use
`hljs.highlight(source, { language }).value` inside `<pre><code>`. Inline a dark
theme such as GitHub Dark so colors work offline. For unsupported languages,
use escaped plain text. Add a file path and a Copy button for reusable snippets.

## Output Location

- **Default:** Write the file to a temporary directory (e.g., `/tmp/<slug>.html`)
  so it does not pollute the current working repository.
- **Project / workspace output:** If the user explicitly asks to save it in the
  current working directory, a specific path, or as a workspace artifact, write
  it there instead.

## Preview Behavior

- If the user only invokes this skill, do **not** open `terminal-browser`.
- If the user also invokes `terminal-browser` or asks for a side-by-side
  preview, follow the `terminal-browser` skill (`../terminal-browser/SKILL.md`)
  to open the generated file.

## Final Response

Put the absolute file path on its own line in a fenced `text` block. Do not
use a Markdown link or a `file://` URL for the path. OpenCode's TUI rejects
local link targets.

```text
/tmp/example.html
```
