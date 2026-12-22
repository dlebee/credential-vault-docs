import type { NavSection } from '../lessons/types.ts'
import { install } from '../lessons/use/install.ts'
import { recoveryCode } from '../lessons/use/recovery-code.ts'
import { firstVault } from '../lessons/use/first-vault.ts'
import { unlockMethods } from '../lessons/use/unlock-methods.ts'
import { unlock } from '../lessons/use/unlock.ts'
import { addPlugin } from '../lessons/use/add-plugin.ts'
import { github } from '../lessons/use/github.ts'
import { git } from '../lessons/use/git.ts'
import { kubernetes } from '../lessons/use/kubernetes.ts'
import { cloud } from '../lessons/use/cloud.ts'
import { shell } from '../lessons/use/shell.ts'
import { rules } from '../lessons/use/rules.ts'
import { ai } from '../lessons/use/ai.ts'
import { recover } from '../lessons/use/recover.ts'

export const use: NavSection[] = [
  { title: 'Start', items: [
    { title: 'Install the app', lesson: install, blurb: 'Apple silicon, macOS 14, a signed download.' },
    { title: 'Back up your recovery code', lesson: recoveryCode, blurb: '12 words that bring every vault back. Do this properly.' },
    { title: 'Unlock methods', lesson: unlockMethods, blurb: 'Touch ID, your Mac password, or a security key.' },
    { title: 'Your first vault', lesson: firstVault, blurb: 'A name, a key, one approval.' },
    { title: 'Unlock, lock and the buddy', lesson: unlock, blurb: 'Windows, reminders, Keep open.' },
  ] },
  { title: 'Plugins', items: [
    { title: 'Add a plugin', lesson: addPlugin, blurb: 'Download, check, then your approval.' },
    { title: 'GitHub CLI and gh', lesson: github, blurb: 'gh in Terminal follows the open vault.' },
    { title: 'Git', lesson: git, blurb: 'Clone and push with tokens you never see.' },
    { title: 'Kubernetes', lesson: kubernetes, blurb: 'Clusters from your cloud plugins, kubectl on the Mac.' },
    { title: 'Azure, DigitalOcean, Linode', lesson: cloud, blurb: 'Device codes and tokens, typed where plugins can’t see.' },
  ] },
  { title: 'Everyday', items: [
    { title: 'The vault shell', lesson: shell, blurb: 'A terminal where the logins live.' },
    { title: 'Rules and activity', lesson: rules, blurb: 'Which hosts a vault may reach, and what it did.' },
    { title: 'AI tools (MCP)', lesson: ai, blurb: 'Let an AI app ask; you decide.' },
    { title: 'Recover your vaults', lesson: recover, blurb: 'When Touch ID stops opening them.' },
  ] },
]
