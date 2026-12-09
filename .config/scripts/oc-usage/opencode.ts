import { Database } from 'bun:sqlite'
import { homedir } from 'node:os'

import type { ProviderUsage } from './index'

type Window = { percent: number; resetsAt: string }

const dataDir = `${process.env.XDG_DATA_HOME ?? `${homedir()}/.local/share`}/opencode`
const labels = { rolling: '5h', weekly: 'weekly', monthly: 'monthly' } as const

async function readKey() {
  // OpenCode 2 keeps the current key in its database; auth.json holds an older imported copy.
  const db = new Database(`${dataDir}/opencode.db`, { readonly: true })
  const row = db
    .query(
      `SELECT value FROM credential WHERE integration_id IN ('opencode-go', 'opencode') AND active IS NOT 0
       ORDER BY active DESC, time_created DESC LIMIT 1`
    )
    .get() as { value: string } | null
  db.close()
  if (row) return (JSON.parse(row.value) as { key: string }).key
  const auth = await Bun.file(`${dataDir}/auth.json`).json()
  return auth['opencode-go']?.key ?? process.env.OPENCODE_API_KEY
}

async function getUsage(): Promise<ProviderUsage> {
  const key = await readKey()
  if (!key) throw new Error('No OpenCode Go key found')
  const response = await fetch('https://opencode.ai/zen/go/v1/usage', {
    headers: { Authorization: `Bearer ${key}` }
  })
  // A valid key without an active Go subscription gets a 403 that says why.
  if (!response.ok) throw new Error(`OpenCode Go usage returned ${response.status}: ${await response.text()}`)
  const { usage }: { usage: Record<keyof typeof labels, Window> } = await response.json()

  const windows = Object.entries(usage).map(([name, window]) => ({
    label: labels[name as keyof typeof labels],
    leftPercent: Math.round(100 - window.percent),
    resetsAt: new Date(window.resetsAt)
  }))
  return { provider: 'OpenCode Go', windows }
}

export default {
  name: 'OpenCode Go',
  getUsage
}
