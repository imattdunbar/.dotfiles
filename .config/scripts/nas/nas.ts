import { $ } from 'bun'
import { homedir } from 'node:os'

const label = 'dunbarnas-shared'
const directory = `${homedir()}/Library/LaunchAgents`
const source = `${import.meta.dir}/${label}.plist`
const destination = `${directory}/${label}.plist`
const domain = `gui/${(await $`/usr/bin/id -u`.text()).trim()}`
const service = `${domain}/${label}`

await $`/bin/mkdir -p ${directory}`
await $`/bin/cp -n ${source} ${destination}`

const status = await $`/bin/launchctl print ${service}`.quiet().nothrow()
if (status.exitCode !== 0) {
  await $`/bin/launchctl bootstrap ${domain} ${destination}`
}
