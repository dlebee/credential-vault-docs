/** A screenshot of the real app: headless WebKit driving the engine on fakes.
 * size: true for half width, or a width in pixels for small panels like the buddy. */
export function shot(file: string, alt: string, caption = '', size: boolean | number = false, bare = typeof size === 'number'): string {
  const src = `${import.meta.env.BASE_URL}shots/${file}`
  const attrs = typeof size === 'number' ? ` class="shot${bare ? ' bare' : ''}" style="width:${size}px"` : ` class="shot${size ? ' half' : ''}"`
  return `<figure${attrs}><img src="${src}" alt="${alt}" loading="lazy" />${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`
}
