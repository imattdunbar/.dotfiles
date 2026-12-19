import { $ } from 'bun'
import { spaceLog } from '../util'

spaceLog('Running mise updates...')

await $`mise self-update --yes`.nothrow()
await $`mise --yes -C ${Bun.env.HOME} upgrade --minimum-release-age 0d`.nothrow()

spaceLog('mise updates finished')
