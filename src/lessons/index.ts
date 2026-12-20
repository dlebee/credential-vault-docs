import type { Lesson, Part } from './types.ts'
import { home } from './home.ts'
import { use } from '../nav/use.ts'
import { security } from '../nav/security.ts'
import { build } from '../nav/build.ts'

export const parts: Part[] = [
  { id: 'use', title: 'Use', tool: 'the app', blurb: 'From installing to everyday use: vaults, plugins, gh, git and kubectl.', sections: use },
  { id: 'security', title: 'Security', tool: 'how', blurb: 'How your logins stay sealed, and the limits.', sections: security },
  { id: 'build', title: 'Build plugins', tool: 'SDK', blurb: 'Write a plugin: manifest, protocol, components, integrations.', sections: build },
]

export const homePage: Lesson = home
export const lessons: Lesson[] = parts.flatMap((p) => p.sections.flatMap((s) => s.items.flatMap((i) => (i.lesson ? [i.lesson] : []))))
export const partOf = (l: Lesson): Part | undefined => parts.find((p) => p.sections.some((s) => s.items.some((i) => i.lesson === l)))
