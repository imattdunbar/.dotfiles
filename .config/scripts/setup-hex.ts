import { lstatSync, mkdirSync, mkdtempSync, readlinkSync, renameSync, statSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

// Hex uses the App Support path. The link directs it to the synced folder.
const target = join(homedir(), '.config', 'hex')
const link = join(homedir(), 'Library', 'Application Support', 'hex')
const parent = dirname(link)

// Inspect the path itself so we can tell a symlink from a real folder.
const existing = lstatSync(link, { throwIfNoEntry: false })
const settings = join(target, 'settings.json')

if (existing?.isSymbolicLink() && resolve(parent, readlinkSync(link)) === target) {
  // The correct link is already in place, even if it uses a relative path.
  console.log(`Already set up: ${link} -> ${target}`)
} else if (existing && !existing.isDirectory()) {
  // Leave unexpected files and links alone.
  console.error(`Cannot create the symlink: ${link} is not a directory and does not point to ${target}.`)
  process.exitCode = 1
} else if (!statSync(settings, { throwIfNoEntry: false })?.isFile()) {
  // Keep the local setup intact until the synced settings file is available.
  console.error(`Cannot create the symlink: sync ${settings} first.`)
  process.exitCode = 1
} else {
  // On a fresh machine, the parent folder can be absent.
  mkdirSync(parent, { recursive: true })
  if (existing) {
    // Save the local folder under a unique name so earlier backups stay intact.
    const backup = join(mkdtempSync(`${link}.backup-`), 'hex')
    renameSync(link, backup)
    console.log(`Backed up ${link} to ${backup}`)
  }

  // Hex can use its usual path without a second copy of the settings.
  symlinkSync(target, link)
  console.log(`Created ${link} -> ${target}`)
}
