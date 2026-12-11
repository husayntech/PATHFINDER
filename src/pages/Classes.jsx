import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Laptop } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { CLASSES } from '../data/classes'

export default function Classes() {
  usePageMeta(
    'Class Pages & CBT Practice',
    'Explore Pathfinders Islamic Model Schools class pages with subjects, study resources and interactive CBT practice quizzes for JSS 1–2 and SSS 1–2.'
  )

  return (
    <>
      <PageHero
        breadcrumb="Classes"
        eyebrow="Learning Online"
        title="Class Pages"
        text="Choose a class to see the subjects on offer, study guidance and the CBT practice quizzes available to students."
      />

      <section className="section bg-royal-800">
        <div className="container-x">
          <div className="grid gap-5 sm:grid-cols-2">
            {CLASSES.map((item, index) => (
              <Reveal key={item.id} delay={index * 60}>
                <Link
                  to={`/classes/${item.id}`}
                  className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-academic-200/50 hover:bg-white/[0.06]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/15 text-academic-200">
                      <BookOpen size={22} />
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/55">
                      {item.level}
                    </span>
                  </div>
                  <h2 className="mt-6 text-2xl text-white group-hover:text-academic-100">{item.name}</h2>
                  <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-slate-300">{item.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="flex items-center gap-1.5 text-[11.5px] text-white/50">
                      <Laptop size={13} /> CBT practice quizzes
                    </span>
                    <span className="flex items-center gap-1.5 text-[12px] font-semibold text-academic-200">
                      Open class
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
