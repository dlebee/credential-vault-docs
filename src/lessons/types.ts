export interface Lesson {
  /** URL slug, used as `#/<id>` */
  id: string
  title: string
  render: (root: HTMLElement) => void | (() => void)
}
export interface NavItem { title: string; lesson?: Lesson; blurb?: string }
export interface NavSection { title: string; items: NavItem[] }
/** A part is one audience: people using the app, how it keeps secrets, plugin authors. */
export interface Part { id: 'use' | 'security' | 'build'; title: string; tool: string; blurb: string; sections: NavSection[] }
