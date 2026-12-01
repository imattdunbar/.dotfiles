import { $ } from 'bun'
import { constants } from 'node:fs'
import { copyFile } from 'node:fs/promises'
import { homedir } from 'node:os'

// `nas` sets up the agent for your Mac desktop session. The plist handles the mount and retries.
const label = 'dunbarnas-shared'
const directory = `${homedir()}/Library/LaunchAgents`
const source = `${import.meta.dir}/${label}.plist`
const destination = `${directory}/${label}.plist`
const domain = `gui/${(await $`/usr/bin/id -u`.text()).trim()}`
const service = `${domain}/${label}`

// Keep the installed plist if it exists. macOS `cp -n` can exit 1 just because it skipped the copy.
await $`/bin/mkdir -p ${directory}`
try {
  await copyFile(source, destination, constants.COPYFILE_EXCL)
} catch (error) {
  // An existing copy is fine. A missing source or a permissions error still needs attention.
  if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) {
    throw error
  }
}

// If launchctl cannot find the agent, try to load it. Let any load error show in the terminal.
const status = await $`/bin/launchctl print ${service}`.quiet().nothrow()
if (status.exitCode !== 0) {
  await $`/bin/launchctl bootstrap ${domain} ${destination}`
}

// Check the mount table so an empty folder does not count as a share.
// If the NAS is offline or the agent needs more time, run `nas` again once the share is mounted.
const mounts = await $`/sbin/mount`.text()
if (mounts.includes(' on /Volumes/Shared (')) {
  await $`/usr/bin/open /Volumes/Shared`
}
