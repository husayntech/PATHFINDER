import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function PageHero({ eyebrow, title, text, breadcrumb, image, children }) {
  return (
    <section className="relative overflow-hidden bg-royal-900 pb-16 pt-[122px] text-white sm:pb-20 sm:pt-[160px]">
      <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-academic/30 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-royal-400/25 blur-[110px]"
        aria-hidden="true"
      />
      {image && (
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] lg:block">
          <img src={image} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-royal-900 via-royal-900/70 to-transparent" />
        </div>
      )}

      <div className="container-x relative">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-[11.5px] text-white/50">
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight size={12} />
            <span className="text-academic-200">{breadcrumb}</span>
          </nav>
        )}
        {eyebrow && <span className="eyebrow-light">{eyebrow}</span>}
        <h1 className="mt-5 max-w-3xl text-balance text-4xl leading-[1.08] text-white sm:text-5xl lg:text-[3.4rem]">
          {title}
        </h1>
        {text && (
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/65 sm:text-base">
            {text}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}
