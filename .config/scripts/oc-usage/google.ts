import { $ } from 'bun'

import type { ProviderUsage } from './index'

type Usage = {
  status: string
  command: {
    data: {
      groups: {
        name: string
        buckets?: { window?: string; remaining_fraction?: number; reset_time?: string }[]
      }[]
    }
  }
}

async function getUsage(): Promise<ProviderUsage> {
  const usage: Usage = await $`agy usage --json`.env({ ...process.env, AGY_CLI_DISABLE_AUTO_UPDATE: 'true' }).json()
  if (usage.status !== 'SUCCESS') throw new Error(`agy usage status: ${usage.status}`)

  // Only the Gemini limits matter here; the Claude and GPT group is left out.
  const gemini = usage.command.data.groups.filter((group) => group.name.startsWith('Gemini'))
  const windows = gemini.flatMap((group) =>
    (group.buckets ?? []).map((bucket) => ({
      label: bucket.window ?? 'quota',
      leftPercent: Math.round((bucket.remaining_fraction ?? 0) * 100),
      // A bucket without a reset time has an unstarted window.
      resetsAt: bucket.reset_time ? new Date(bucket.reset_time) : null
    }))
  )
  return { provider: 'Antigravity', windows }
}

export default {
  name: 'Antigravity',
  getUsage
}
