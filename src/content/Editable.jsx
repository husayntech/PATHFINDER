import { useContent } from './ContentProvider'
import { looksRich, sanitizeHtml } from './sanitize'

function useEditableProps(id) {
  const { editingActive, selected, select } = useContent()
  if (!editingActive) return {}
  return {
    'data-edit-id': id,
    'data-selected': selected === id ? 'true' : undefined,
    role: 'button',
    tabIndex: 0,
    onClick: (event) => {
      event.preventDefault()
      event.stopPropagation()
      select(id)
    },
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        event.stopPropagation()
        select(id)
      }
    },
  }
}

export function Editable({ id, as: Tag = 'span', className = '', children, ...rest }) {
  const { getValue } = useContent()
  const text = String(getValue(id).value ?? '')
  const editProps = useEditableProps(id)

  if (looksRich(text)) {
    return (
      <Tag
        className={className}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }}
        {...rest}
        {...editProps}
      />
    )
  }

  return (
    <Tag className={className} {...rest} {...editProps}>
      {text || children}
    </Tag>
  )
}

export function EditableImage({ id, className = '', fallback, ...rest }) {
  const { editingActive, selected, select, getValue } = useContent()
  const value = getValue(id)
  const src = value.src ?? fallback?.src
  const alt = value.alt ?? fallback?.alt ?? ''

  if (!editingActive) {
    return <img src={src} alt={alt} className={className} {...rest} />
  }

  return (
    <span
      className="relative block h-full w-full"
      data-edit-id={id}
      data-selected={selected === id ? 'true' : undefined}
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        select(id)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          select(id)
        }
      }}
    >
      <img src={src} alt={alt} className={className} {...rest} />
      <span className="edit-image-tag">Edit image</span>
    </span>
  )
}
