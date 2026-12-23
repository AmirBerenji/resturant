import { useEffect } from 'react'

export const SITE_NAME = 'Forno & Brace'

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.content = content
}

/** Gives each page its own title and description (also mirrored to the social tags). */
export function usePageMeta(title: string, description: string, opts: { noindex?: boolean } = {}) {
  useEffect(() => {
    document.title = title
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', opts.noindex ? 'noindex' : 'index, follow')
  }, [title, description, opts.noindex])
}
