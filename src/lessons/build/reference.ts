import { mdLesson } from '../../ui/md.ts'
import tutorialMd from '../../../content/tutorial.md?raw'
import manifestMd from '../../../content/manifest.md?raw'
import protocolMd from '../../../content/protocol.md?raw'
import componentsMd from '../../../content/components.md?raw'
import integrationsMd from '../../../content/integrations.md?raw'
import testingMd from '../../../content/testing.md?raw'
import releasingMd from '../../../content/releasing.md?raw'

export const tutorial = mdLesson('build/tutorial', 'Write your first plugin', 'Build plugins · Start', tutorialMd)
export const manifest = mdLesson('build/manifest', 'Manifest reference', 'Build plugins · Reference', manifestMd)
export const protocol = mdLesson('build/protocol', 'Protocol reference', 'Build plugins · Reference', protocolMd)
export const components = mdLesson('build/components', 'Components reference', 'Build plugins · Reference', componentsMd)
export const integrations = mdLesson('build/integrations', 'Integrations', 'Build plugins · Plugins together', integrationsMd)
export const testing = mdLesson('build/testing', 'Testing on fakes', 'Build plugins · Ship', testingMd)
export const releasing = mdLesson('build/releasing', 'Releasing on GitHub', 'Build plugins · Ship', releasingMd)
