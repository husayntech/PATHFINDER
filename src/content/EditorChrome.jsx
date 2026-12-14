import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CaseLower,
  CaseUpper,
  Check,
  Eye,
  Italic,
  Link2,
  Loader2,
  LogOut,
  Rocket,
  Save,
  Underline,
  Upload,
  X,
} from 'lucide-react'
import { useContent } from './ContentProvider'
import { DEFAULTS } from './defaults'
import { sanitizeHtml } from './sanitize'

function transformCase(text, mode) {
  if (mode === 'upper') return text.toUpperCase()
  if (mode === 'lower') return text.toLowerCase()
  return text
}

function ToolButton({ onClick, label, active = false, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
        active ? 'bg-academic text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

function RichField({ html, onChange }) {
  const ref = useRef(null)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (ref.current && !focused) ref.current.innerHTML = sanitizeHtml(html)
  }, [html, focused])

  const exec = (command, value) => {
    ref.current?.focus()
    document.execCommand(command, false, value)
    if (ref.current) onChange(sanitizeHtml(ref.current.innerHTML))
  }

  const changeCase = (mode) => {
    const element = ref.current
    if (!element) return
    element.focus()
    const selection = window.getSelection()
    const hasSelection =
      selection && !selection.isCollapsed && element.contains(selection.anchorNode)

    if (hasSelection) {
      document.execCommand('insertText', false, transformCase(selection.toString(), mode))
    } else {
      const walk = (node) => {
        node.childNodes.forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            child.nodeValue = transformCase(child.nodeValue, mode)
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            walk(child)
          }
        })
      }
      walk(element)
    }
    onChange(sanitizeHtml(element.innerHTML))
  }

  const addLink = () => {
    const url = window.prompt('Link address', 'https://')
    if (!url) return
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) {
      window.alert('Use an https:// address, mailto:, tel:, or a path starting with /')
      return
    }
    exec('createLink', url)
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-white/[0.04]">
      <div className="flex items-center gap-0.5 border-b border-white/10 px-1.5 py-1">
        <ToolButton label="Bold" onClick={() => exec('bold')}>
          <Bold size={15} />
        </ToolButton>
        <ToolButton label="Italic" onClick={() => exec('italic')}>
          <Italic size={15} />
        </ToolButton>
        <ToolButton label="Underline" onClick={() => exec('underline')}>
          <Underline size={15} />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-white/15" />
        <ToolButton label="Align left" onClick={() => exec('justifyLeft')}>
          <AlignLeft size={15} />
        </ToolButton>
        <ToolButton label="Align centre" onClick={() => exec('justifyCenter')}>
          <AlignCenter size={15} />
        </ToolButton>
        <ToolButton label="Align right" onClick={() => exec('justifyRight')}>
          <AlignRight size={15} />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-white/15" />
        <ToolButton label="UPPERCASE" onClick={() => changeCase('upper')}>
          <CaseUpper size={16} />
        </ToolButton>
        <ToolButton label="lowercase" onClick={() => changeCase('lower')}>
          <CaseLower size={16} />
        </ToolButton>
        <span className="mx-1 h-5 w-px bg-white/15" />
        <ToolButton label="Add link" onClick={addLink}>
          <Link2 size={15} />
        </ToolButton>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onInput={(event) => onChange(sanitizeHtml(event.currentTarget.innerHTML))}
        className="max-h-52 min-h-[92px] overflow-y-auto px-3 py-2.5 text-[13.5px] leading-relaxed text-white outline-none [&_a]:text-academic-200 [&_a]:underline"
      />
    </div>
  )
}

function ImagePanel({ id }) {
  const { getValue, setField } = useContent()
  const value = getValue(id)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)
  const { upload } = useContent()

  const onFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Images must be smaller than 8 MB.')
      return
    }
    setError(null)
    setUploading(true)
    try {
      const url = await upload(file)
      setField(id, { src: url })
    } catch (uploadError) {
      console.error(uploadError)
      setError(uploadError.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-white/5">
        {value.src ? (
          <img src={value.src} alt="" className="max-h-40 w-full object-contain" />
        ) : (
          <div className="flex h-24 items-center justify-center text-xs text-white/50">No image</div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-primary flex-1 !py-2.5 !text-[12px]"
        >
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {uploading ? 'Uploading…' : 'Replace image'}
        </button>
        {value.src && (
          <button
            type="button"
            onClick={() => setField(id, { src: '', alt: '' })}
            className="btn-outline !px-3 !py-2.5 !text-[12px]"
          >
            Remove
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      <label className="block">
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">
          Alternative text
        </span>
        <input
          value={value.alt ?? ''}
          onChange={(event) => setField(id, { alt: event.target.value })}
          placeholder="Describe the image for screen readers"
          className="field !py-2.5 !text-[13px]"
        />
      </label>

      {error && <p className="text-[12px] text-rose-300">{error}</p>}
      <p className="text-[11.5px] leading-relaxed text-white/45">
        Uploads go to the school&apos;s Supabase storage. New images appear on the site once you
        publish.
      </p>
    </div>
  )
}

function TextPanel({ id }) {
  const { getValue, setField } = useContent()
  const value = getValue(id)
  const kind = DEFAULTS[id]?.kind ?? 'text'
  const ref = useRef(null)

  if (kind === 'richtext') {
    return <RichField html={value.value ?? ''} onChange={(next) => setField(id, { value: next })} />
  }

  const applyCase = (mode) => {
    const element = ref.current
    const text = value.value ?? ''
    const start = element?.selectionStart ?? 0
    const end = element?.selectionEnd ?? 0

    if (element && end > start) {
      const replaced = transformCase(text.slice(start, end), mode)
      setField(id, { value: text.slice(0, start) + replaced + text.slice(end) })
      requestAnimationFrame(() => {
        element.focus()
        element.setSelectionRange(start, start + replaced.length)
      })
      return
    }

    setField(id, { value: transformCase(text, mode) })
  }

  return (
    <div>
      <div className="mb-2 flex items-center gap-1">
        <span className="mr-auto text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
          Letter case
        </span>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => applyCase('upper')}
          title="UPPERCASE"
          className="flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <CaseUpper size={14} />
          Uppercase
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => applyCase('lower')}
          title="lowercase"
          className="flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <CaseLower size={14} />
          lowercase
        </button>
      </div>
      <textarea
        ref={ref}
        value={value.value ?? ''}
        onChange={(event) => setField(id, { value: event.target.value })}
        rows={3}
        className="field !text-[13px]"
      />
      <p className="mt-1.5 text-[11px] leading-relaxed text-white/40">
        Select part of the text to change only that part, or leave nothing selected to change the
        whole field.
      </p>
    </div>
  )
}

function Inspector() {
  const { selected, select, getValue, dirtyCount } = useContent()
  if (!selected) return null

  const meta = DEFAULTS[selected]
  const kind = meta?.kind ?? 'text'
  const value = getValue(selected)

  return (
    <aside
      className="fixed bottom-20 right-3 z-[85] w-[min(360px,calc(100vw-1.5rem))] max-h-[62vh] overflow-y-auto rounded-2xl border border-academic/40 bg-royal-900/98 p-4 text-white shadow-premium backdrop-blur-xl"
      aria-label="Element editor"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-academic-200">
            {meta?.section ?? 'Website content'}
          </p>
          <h3 className="mt-1 truncate text-[15px] font-semibold text-white">
            {meta?.label ?? selected}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => select(null)}
          aria-label="Close editor"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-4">
        {kind === 'image' ? (
          <ImagePanel id={selected} />
        ) : (
          <TextPanel id={selected} />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
        <span className="text-[11px] text-white/45">
          {kind === 'image' ? (value.alt ? 'Alternative text set' : 'Alt text missing') : 'Edits stay on this device until saved'}
        </span>
        <button type="button" onClick={() => select(null)} className="btn-white !px-4 !py-2 !text-[11.5px]">
          <Check size={13} />
          Done
        </button>
      </div>
    </aside>
  )
}

export default function EditorChrome() {
  const location = useLocation()
  const {
    editingActive,
    dirtyCount,
    hasDrafts,
    busy,
    notice,
    saveDraft,
    publish,
    exitEditing,
    showDrafts,
    setShowDrafts,
  } = useContent()

  // The admin dashboard has its own editors (resultsheet, students, staff).
  // Do not show the website editor bar there.
  const inAdmin = location.pathname.startsWith('/admin')
  if (!editingActive || inAdmin) return null

  return (
    <>
      <div className="no-print fixed inset-x-0 bottom-0 z-[90] px-3 pb-3">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-academic/40 bg-royal-900/97 p-2 text-white shadow-premium backdrop-blur-xl">
          <span className="flex items-center gap-2 rounded-full bg-academic/20 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-academic-100">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Website editing mode active
          </span>

          <button
            type="button"
            onClick={() => setShowDrafts((visible) => !visible)}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-white/80 hover:bg-white/10 hover:text-white"
          >
            <Eye size={13} />
            {showDrafts ? 'Preview live' : 'Preview drafts'}
          </button>

          <button
            type="button"
            onClick={saveDraft}
            disabled={busy || !dirtyCount}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold hover:bg-white/10 hover:text-white disabled:opacity-40 ${
              dirtyCount ? 'bg-amber-400/15 text-amber-200' : 'text-white/80'
            }`}
            title={dirtyCount ? 'Your changes are not saved yet' : 'No unsaved changes'}
          >
            <Save size={13} />
            {dirtyCount ? `Unsaved (${dirtyCount}) — Save` : 'No unsaved changes'}
          </button>

          <button
            type="button"
            onClick={publish}
            disabled={busy || (!dirtyCount && !hasDrafts)}
            className="flex items-center gap-1.5 rounded-full bg-academic px-3.5 py-1.5 text-[11.5px] font-bold text-white hover:bg-academic-400 disabled:opacity-40"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Rocket size={13} />}
            Publish
          </button>

          <button
            type="button"
            onClick={exitEditing}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-white/60 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={13} />
            Exit
          </button>
        </div>
      </div>

      <Inspector />

      {notice && (
        <div className="no-print pointer-events-none fixed inset-x-0 top-24 z-[95] flex justify-center px-4">
          <div
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-semibold shadow-premium ${
              notice.tone === 'error' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
            }`}
          >
            {notice.tone === 'error' ? <X size={14} /> : <Check size={14} />}
            {notice.message}
          </div>
        </div>
      )}
    </>
  )
}
