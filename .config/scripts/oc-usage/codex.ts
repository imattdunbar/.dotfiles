import type { ProviderUsage } from './index'

type Window = { usedPercent: number; windowDurationMins?: number | null; resetsAt?: number | null }
type RateLimits = { planType?: string | null; primary?: Window | null; secondary?: Window | null }

// Sends one JSON-RPC request to `codex app-server` after the initialize handshake.
async function readRateLimits(): Promise<{ rateLimits: RateLimits }> {
  const proc = Bun.spawn(['codex', 'app-server'], { stdin: 'pipe', stdout: 'pipe', stderr: 'ignore' })
  const send = (message: object) => proc.stdin.write(`${JSON.stringify(message)}\n`)

  send({
    id: 1,
    method: 'initialize',
    params: {
      clientInfo: { name: 'oc-usage', title: 'oc-usage', version: '0.0.1' },
      capabilities: { experimentalApi: true }
    }
  })
  await proc.stdin.flush()

  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for await (const chunk of proc.stdout) {
      buffer += decoder.decode(chunk, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.trim()) continue
        const message = JSON.parse(line)
        // Send the read only after the server accepts initialize.
        if (message.id === 1) {
          send({ method: 'initialized' })
          send({ id: 2, method: 'account/rateLimits/read', params: null })
          await proc.stdin.flush()
          continue
        }
        if (message.id !== 2) continue
        if (message.error) throw new Error(JSON.stringify(message.error))
        return message.result
      }
    }
  } finally {
    proc.kill()
  }
  throw new Error('codex app-server exited before it answered')
}

async function getUsage(): Promise<ProviderUsage> {
  const { rateLimits } = await readRateLimits()
  const windows = [rateLimits.primary, rateLimits.secondary].flatMap((window) => {
    if (!window) return []
    const label = window.windowDurationMins === 10080 ? 'weekly' : '5h'
    return [
      {
        label,
        leftPercent: 100 - window.usedPercent,
        resetsAt: window.resetsAt ? new Date(window.resetsAt * 1000) : null
      }
    ]
  })
  return { provider: 'Codex', plan: rateLimits.planType ?? undefined, windows }
}

export default {
  name: 'Codex',
  getUsage
}
