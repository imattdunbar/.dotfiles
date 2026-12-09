import { createCliRenderer } from '@opentui/core'
import { createRoot, useKeyboard, useRenderer } from '@opentui/react'
import { useEffect, useState } from 'react'

import claude from './claude'
import codex from './codex'
import google from './google'
import opencode from './opencode'

export type UsageWindow = { label: string; leftPercent: number; resetsAt: Date | null }
export type ProviderUsage = { provider: string; plan?: string; windows: UsageWindow[] }

const providers = [claude, codex, google, opencode]
const REFRESH_MS = 5 * 60_000
const BAR_WIDTH = 30
const WINDOW_ORDER = ['5h', 'weekly', 'monthly']
const DIM = '#808080'
const RESET = '#87afff'
const ACCENT: Record<string, string> = { Claude: '#d97757', Codex: '#ffffff', Antigravity: '#4285f4' }
const CACHE_PATH = `${import.meta.dir}/usage.json`

type Cache = { updatedAt: Date; usage: ProviderUsage[] }

// A provider that fails once (no subscription, no login) is not asked again until the next launch.
const hidden = new Set<string>()

export async function readAll(): Promise<ProviderUsage[]> {
  const active = providers.filter((provider) => !hidden.has(provider.name))
  const results = await Promise.allSettled(active.map((provider) => provider.getUsage()))
  return results.flatMap((result, index) => {
    if (result.status === 'fulfilled') return [result.value]
    hidden.add(active[index]!.name)
    return []
  })
}

async function readCache(): Promise<Cache | null> {
  const file = Bun.file(CACHE_PATH)
  if (!(await file.exists())) return null
  // A broken cache only costs the instant first paint; the refresh rewrites it.
  const raw: { updatedAt: string; usage: ProviderUsage[] } | null = await file.json().catch(() => null)
  if (!raw) return null
  // JSON stores dates as strings.
  return {
    updatedAt: new Date(raw.updatedAt),
    usage: raw.usage.map((provider) => ({
      ...provider,
      windows: provider.windows.map((window) => ({
        ...window,
        resetsAt: window.resetsAt ? new Date(window.resetsAt) : null
      }))
    }))
  }
}

function color(left: number) {
  if (left > 50) return '#5fd787'
  if (left > 20) return '#ffd75f'
  return '#ff5f5f'
}

function bar(left: number) {
  const filled = Math.round((Math.min(100, Math.max(0, left)) / 100) * BAR_WIDTH)
  return '█'.repeat(filled) + '░'.repeat(BAR_WIDTH - filled)
}

function formatReset(date: Date | null) {
  if (!date) return 'not started'
  return `resets ${date.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
}

function byWindow(a: UsageWindow, b: UsageWindow) {
  return WINDOW_ORDER.indexOf(a.label) - WINDOW_ORDER.indexOf(b.label)
}

function App({ cache }: { cache: Cache | null }) {
  const renderer = useRenderer()
  const [usage, setUsage] = useState<ProviderUsage[]>(cache?.usage ?? [])
  const [updatedAt, setUpdatedAt] = useState<Date | null>(cache?.updatedAt ?? null)
  const [loading, setLoading] = useState(false)

  const refresh = async () => {
    setLoading(true)
    const next = await readAll()
    const now = new Date()
    setUsage(next)
    setUpdatedAt(now)
    setLoading(false)
    await Bun.write(CACHE_PATH, JSON.stringify({ updatedAt: now, usage: next }, null, 2))
  }

  useEffect(() => {
    // A cache younger than REFRESH_MS waits out the rest of its interval before the first read.
    const age = cache ? Date.now() - cache.updatedAt.getTime() : REFRESH_MS
    let timer: ReturnType<typeof setTimeout>
    const tick = async () => {
      await refresh()
      timer = setTimeout(tick, REFRESH_MS)
    }
    timer = setTimeout(tick, Math.max(0, REFRESH_MS - age))
    return () => clearTimeout(timer)
  }, [])

  useKeyboard((key) => {
    if (key.name === 'r' && !loading) refresh()
    if (key.name === 'q') {
      renderer.destroy()
      process.exit(0)
    }
  })

  return (
    <box flexDirection="column" padding={1} gap={2}>
      {usage.map((provider) => (
        <box key={provider.provider} flexDirection="column" gap={1}>
          <text>
            <span fg={ACCENT[provider.provider] ?? DIM}>▌ </span>
            <strong>{provider.provider}</strong>
          </text>
          {provider.windows.toSorted(byWindow).map((window) => (
            <text key={window.label}>
              {window.label.padEnd(9)}
              <span fg={color(window.leftPercent)}>{bar(window.leftPercent)}</span>
              {` ${String(window.leftPercent).padStart(3)}% left   `}
              <strong fg={RESET}>{formatReset(window.resetsAt)}</strong>
            </text>
          ))}
        </box>
      ))}
      <text fg={DIM}>
        {updatedAt
          ? `Last updated ${updatedAt.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
          : 'No data yet'}
        {loading ? ' · refreshing…' : ''} · r refresh · q quit
      </text>
    </box>
  )
}

// Importing readAll elsewhere must not take over the terminal.
if (import.meta.main) {
  const cache = await readCache()
  const renderer = await createCliRenderer()
  createRoot(renderer).render(<App cache={cache} />)
}
