import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { GALLERY_CATEGORIES } from '../data/site'

export default function GalleryGrid({
  items,
  showFilters = false,
  limit,
  className = '',
}) {
  const [category, setCategory] = useState('All')
  const [activeIndex, setActiveIndex] = useState(null)

  const filtered = useMemo(() => {
    const list = category === 'All' ? items : items.filter((i) => i.category === category)
    return limit ? list.slice(0, limit) : list
  }, [items, category, limit])

  const close = useCallback(() => setActiveIndex(null), [])
  const step = useCallback(
    (direction) =>
      setActiveIndex((current) => {
        if (current === null) return current
        return (current + direction + filtered.length) % filtered.length
      }),
    [filtered.length]
  )

  useEffect(() => {
    if (activeIndex === null) return

    const onKey = (event) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }

    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [activeIndex, close, step])

  const active = activeIndex !== null ? filtered[activeIndex] : null

  return (
    <div className={className}>
      {showFilters && (
        <div className="no-scrollbar -mx-5 mb-9 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {GALLERY_CATEGORIES.map((item) => {
            const isActive = category === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={isActive}
                className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold transition-all ${
                  isActive
                    ? 'bg-academic text-white shadow-[0_10px_24px_-12px_rgba(35,115,172,0.8)]'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-academic/40 hover:text-academic-200'
                }`}
              >
                {item}
              </button>
            )
          })}
        </div>
      )}

      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {filtered.map((item, index) => (
          <button
            key={`${item.src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-royal-750 text-left"
            aria-label={`View image: ${item.title}`}
          >
            <div
              className={`w-full overflow-hidden ${
                item.span === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/3]'
              }`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-royal-900/85 via-royal-900/10 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                  {item.category}
                </span>
                <p className="mt-1 font-display text-lg leading-tight text-white">{item.title}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 translate-y-1 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <Expand size={15} />
              </span>
            </div>
          </button>
        ))}
      </div>

      {active &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="fixed inset-0 z-[80] flex flex-col bg-royal-900/95 backdrop-blur-md animate-fade-in"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 text-white sm:px-8">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                {active.category}
              </span>
              <p className="font-display text-lg">{active.title}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close image viewer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          <div
            className="flex flex-1 items-center justify-center px-4 pb-6 sm:px-16"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="mr-3 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 sm:flex"
            >
              <ArrowLeft size={20} />
            </button>
            <img
              src={active.src}
              alt={active.alt}
              className="max-h-[76vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="ml-3 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 sm:flex"
            >
              <ArrowRight size={20} />
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 pb-6 text-[12px] text-white/60 sm:hidden">
            <button type="button" onClick={() => step(-1)} className="flex items-center gap-1">
              <ArrowLeft size={14} /> Previous
            </button>
            <span>
              {(activeIndex ?? 0) + 1} / {filtered.length}
            </span>
            <button type="button" onClick={() => step(1)} className="flex items-center gap-1">
              Next <ArrowRight size={14} />
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
