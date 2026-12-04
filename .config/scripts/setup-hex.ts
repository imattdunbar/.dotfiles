import { lstatSync, mkdirSync, readlinkSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const target = join(homedir(), '.config', 'hex')
const link = join(homedir(), 'Library', 'Application Support', 'hex')
const parent = dirname(link)

mkdirSync(parent, { recursive: true })
mkdirSync(target, { recursive: true })

try {
  symlinkSync(target, link)
  console.log(`Created ${link} -> ${target}`)
} catch (error) {
  if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) {
    throw error
  }

  if (lstatSync(link).isSymbolicLink() && resolve(parent, readlinkSync(link)) === target) {
    console.log(`Already set up: ${link} -> ${target}`)
  } else {
    console.error(`Cannot create the symlink: ${link} already exists. Move it aside first.`)
    process.exitCode = 1
  }
}
