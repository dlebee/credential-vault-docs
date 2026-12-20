import type { NavSection } from '../lessons/types.ts'
import { what } from '../lessons/security/how-it-works.ts'
import { protects } from '../lessons/security/protects.ts'

export const security: NavSection[] = [
  { title: 'Security', items: [
    { title: 'How it works', lesson: what, blurb: 'Stand-ins on the Mac, logins in a locked VM.' },
    { title: 'What it protects, and what not', lesson: protects, blurb: 'The threat model in plain words.' },
  ] },
]
