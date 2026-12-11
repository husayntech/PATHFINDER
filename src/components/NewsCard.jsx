import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react'
import { EditableImage } from '../content/Editable'

export default function NewsCard({ item }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white/[0.04] shadow-card ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-premium">
      <Link to={`/news/${item.slug}`} className="relative block overflow-hidden">
        <div className="aspect-[16/10] w-full overflow-hidden bg-academic/15">
          <EditableImage
            id={`news.${item.slug}.image`}
            fallback={{ src: item.image, alt: item.imageAlt }}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-royal/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
          {item.category}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-academic px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
          Sample
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-wide text-slate-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} className="text-academic-200" />
            {item.dateLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 size={13} className="text-academic-200" />
            3 min read
          </span>
        </div>

        <h3 className="mt-3 text-balance text-xl leading-snug">
          <Link to={`/news/${item.slug}`} className="transition-colors hover:text-academic-200">
            {item.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-slate-300">
          {item.excerpt}
        </p>

        <Link
          to={`/news/${item.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-academic-200 transition-colors hover:text-academic-200"
        >
          Read More
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  )
}
