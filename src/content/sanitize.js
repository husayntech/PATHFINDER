// Allow-list sanitiser for administrator-authored rich text. Anything outside
// the allowed tags/attributes is unwrapped or dropped, so no scripts, event
// handlers, iframes or javascript: URLs can reach the page.
const ALLOWED = {
  B: [],
  STRONG: [],
  I: [],
  EM: [],
  U: [],
  BR: [],
  P: [],
  DIV: [],
  SPAN: ['style'],
  A: ['href', 'rel'],
}

const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|\/|#)/i

export function sanitizeHtml(html) {
  if (typeof document === 'undefined') return ''
  const template = document.createElement('template')
  template.innerHTML = String(html ?? '')

  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove()
        return
      }

      walk(child)

      const tag = child.tagName
      if (!(tag in ALLOWED)) {
        const fragment = document.createDocumentFragment()
        while (child.firstChild) fragment.appendChild(child.firstChild)
        child.replaceWith(fragment)
        return
      }

      Array.from(child.attributes).forEach((attribute) => {
        const name = attribute.name.toLowerCase()
        if (!ALLOWED[tag].includes(name)) {
          child.removeAttribute(attribute.name)
          return
        }
        if (name === 'href' && !SAFE_HREF.test(attribute.value.trim())) {
          child.removeAttribute('href')
        }
        if (name === 'style') {
          const align = /text-align:\s*(left|center|right)/i.exec(attribute.value)
          if (align) child.setAttribute('style', `text-align: ${align[1].toLowerCase()}`)
          else child.removeAttribute('style')
        }
      })

      if (tag === 'A') child.setAttribute('rel', 'noopener noreferrer')
    })
  }

  walk(template.content)
  return template.innerHTML
}

export function looksRich(text) {
  return typeof text === 'string' && /<[a-z][\s\S]*>/i.test(text)
}
