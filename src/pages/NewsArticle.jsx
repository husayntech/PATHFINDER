import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Info } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { NEWS } from '../data/site'

export default function NewsArticle() {
  const { slug } = useParams()
  const article = NEWS.find((item) => item.slug === slug)

  usePageMeta(
    article ? article.title : 'Announcement Not Found',
    article?.excerpt
  )

  if (!article) {
    return (
      <PageHero
        breadcrumb="News & Events"
        eyebrow="Newsroom"
        title="Announcement not found"
        text="The announcement you are looking for is no longer available."
      >
        <Link to="/news" className="btn-white">
          <ArrowLeft size={16} />
          Back to News
        </Link>
      </PageHero>
    )
  }

  return (
    <>
      <PageHero
        breadcrumb="News & Events"
        eyebrow={article.category}
        title={article.title}
        text={article.dateLabel}
        image={article.image}
      >
        <Link to="/news" className="btn-white">
          <ArrowLeft size={16} />
          All News & Events
        </Link>
      </PageHero>

      <article className="section bg-royal">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-16">
            <Reveal>
              <div className="overflow-hidden rounded-3xl shadow-card">
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-[11.5px] font-medium uppercase tracking-wide text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-academic-200" />
                  {article.dateLabel}
                </span>
                <span className="rounded-full bg-academic/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                  {article.category}
                </span>
                <span className="rounded-full bg-academic/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                  Demonstration content
                </span>
              </div>

              <div className="prose-school mt-7 max-w-2xl space-y-5">
                {article.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                  <Info size={16} className="mt-0.5 shrink-0 text-academic-200" />
                  <p className="!text-[12.5px] !leading-relaxed !text-slate-400">
                    This is sample content for design review. Official school announcements
                    will be published by the administration and will replace this article.
                  </p>
                </div>
              </div>

              <Link
                to="/news"
                className="mt-9 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-academic-200 transition-colors hover:text-academic-200"
              >
                <ArrowLeft size={15} />
                Back to all news
              </Link>
            </Reveal>

            <aside className="lg:pt-2">
              <div className="rounded-3xl bg-white/[0.05] p-6 ring-1 ring-white/10">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                  Admissions
                </p>
                <h2 className="mt-2 text-xl leading-snug">Applications are open</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
                  JSS 1–2 and SSS 1–2. Begin your child’s application online.
                </p>
                <Link to="/admissions/apply" className="btn-primary mt-5 w-full !px-4 !text-[12px]">
                  Apply for Admission
                </Link>
                <Link
                  to="/contact"
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full px-4 py-2.5 text-[12px] font-semibold text-academic-200 transition-colors hover:bg-white/[0.04]"
                >
                  Contact the school
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  )
}
