import { query } from '@anthropic-ai/claude-agent-sdk'

import type { ProviderUsage } from './index'

type Window = { utilization: number | null; resets_at: string | null }

const labels: Record<string, string> = { five_hour: '5h', seven_day: 'weekly' }

async function getUsage(): Promise<ProviderUsage> {
  const abort = new AbortController()
  const q = query({
    // The prompt never yields, so no message reaches the model.
    prompt: (async function* () {
      await new Promise((resolve) => abort.signal.addEventListener('abort', resolve))
    })(),
    options: { abortController: abort, pathToClaudeCodeExecutable: Bun.which('claude') ?? undefined }
  })

  try {
    await q.initializationResult()
    const usage = await q.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true })
    if (!usage.rate_limits_available || !usage.rate_limits) throw new Error('Claude plan limits are unavailable')

    const windows = Object.entries(usage.rate_limits as Record<string, unknown>).flatMap(([name, value]) => {
      const window = value as Window | null
      if (typeof window?.utilization !== 'number') return []
      return [
        {
          label: labels[name] ?? name.replaceAll('_', ' '),
          leftPercent: Math.round(100 - window.utilization),
          resetsAt: window.resets_at ? new Date(window.resets_at) : null
        }
      ]
    })
    return { provider: 'Claude', plan: usage.subscription_type ?? undefined, windows }
  } finally {
    abort.abort()
  }
}

export default {
  name: 'Claude',
  getUsage
}
