import type { NavSection } from '../lessons/types.ts'
import { tutorial, manifest, protocol, components, integrations, testing, releasing } from '../lessons/build/reference.ts'

export const build: NavSection[] = [
  { title: 'Start', items: [{ title: 'Write your first plugin', lesson: tutorial, blurb: 'The Go starter, step by step.' }] },
  { title: 'Reference', items: [
    { title: 'Manifest', lesson: manifest },
    { title: 'Protocol', lesson: protocol },
    { title: 'Components', lesson: components },
  ] },
  { title: 'Plugins together', items: [{ title: 'Integrations', lesson: integrations, blurb: 'Accept a call, provide a call.' }] },
  { title: 'Ship', items: [
    { title: 'Testing on fakes', lesson: testing },
    { title: 'Releasing on GitHub', lesson: releasing },
  ] },
]
