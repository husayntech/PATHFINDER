import { useMemo, useState } from 'react'
import { Info } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import NewsCard from '../components/NewsCard'
import usePageMeta from '../hooks/usePageMeta'
import { NEWS } from '../data/site'

const categories = ['All', ...Array.from(new Set(NEWS.map((item) => item.category)))]

export default function News() {
  usePageMeta(
    'News & Events',
    'News, announcements and updates from Pathfinders Islamic Model Schools, Ilorin.'
  )
  const [category, setCategory] = useState('All')

  const items = useMemo(
    () => (category === 'All' ? NEWS : NEWS.filter((item) => item.category === category)),
    [category]
  )

  return (
    <>
      <PageHero
        breadcrumb="News & Events"
        eyebrow="Newsroom"
        title="News & Announcements"
        text="School updates, admissions notices and stories from the life of the college."
      />

      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal>
            <div className="flex items-start gap-3 rounded-2xl border border-academic/15 bg-academic/[0.04] p-4 sm:items-center sm:p-5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-academic/10 text-academic-200">
                <Info size={16} />
              </span>
              <p className="text-[12.5px] leading-relaxed text-slate-300">
                The articles below are demonstration content, included so the school can
                review the news layout before official announcements are published.
              </p>
            </div>
          </Reveal>

          <div className="mt-9 flex flex-wrap items-center gap-2">
            {categories.map((item) => {
              const isActive = category === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={isActive}
                  className={`rounded-full px-4 py-2 text-[12px] font-semibold transition-all ${
                    isActive
                      ? 'bg-academic text-white'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-academic/40 hover:text-academic-200'
                  }`}
                >
                  {item}
                </button>
              )
            })}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <Reveal key={item.slug} delay={index * 70}>
                <NewsCard item={item} />
              </Reveal>
            ))}
          </div>

          {items.length === 0 && (
            <p className="mt-12 text-center text-sm text-slate-400">
              There are no announcements in this category yet.
            </p>
          )}
        </div>
      </section>
    </>
  )
}
