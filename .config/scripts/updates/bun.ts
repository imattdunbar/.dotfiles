import { $ } from 'bun'

import { spaceLog } from '../util'

const globals = {
  packages: [
    '@anthropic-ai/claude-code',
    '@openai/codex',
    '@bytebase/dbhub',
    '@google/gemini-cli',
    '@types/bun',
    'open-computer-use',
    'oxfmt',
    'playwriter',
    'pnpm',
    'prettier',
    'prettier-plugin-tailwindcss',
    'wrangler'
  ],
  // Packages with install scripts that Bun must trust
  trusted: ['@opencode/cli', 'agent-browser', 'agent-device', 'hunkdiff']
}

spaceLog('Running bun global package updates...')

await $`bun add --global ${globals.packages}`.nothrow()
await $`bun add --global --trust ${globals.trusted}`.nothrow()
await $`bun update --global`.nothrow()

spaceLog('bun global package updates complete')
