import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  ClipboardCheck,
  Compass,
  Layers,
  Lightbulb,
  Users,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import CTABand from '../components/CTABand'
import usePageMeta from '../hooks/usePageMeta'
import { PROGRAMMES } from '../data/site'

const programmeIcons = { Layers, Compass }

const approach = [
  {
    icon: BookMarked,
    title: 'Structured teaching',
    text: 'Lessons follow a clear sequence, so every student builds on what came before and knows what is expected of them.',
  },
  {
    icon: Lightbulb,
    title: 'Understanding over memorisation',
    text: 'We encourage students to ask questions, explain their thinking and apply what they learn rather than simply recall it.',
  },
  {
    icon: ClipboardCheck,
    title: 'Regular assessment & feedback',
    text: 'Ongoing checks help teachers identify where a student needs support and help parents understand their progress.',
  },
  {
    icon: Users,
    title: 'Guidance from teachers',
    text: 'Small, personal attention means students are known by name and supported as individuals, not just as a class.',
  },
]

export default function Academics() {
  usePageMeta(
    'Academic Programmes',
    'Junior and senior secondary education at Pathfinders Islamic Model Schools, Ilorin — JSS 1–2 and SSS 1–2, taught alongside Islamic upbringing.'
  )

  return (
    <>
      <PageHero
        breadcrumb="Academics"
        eyebrow="Teaching & Learning"
        title="Academic Programmes"
        text="A structured secondary education that builds knowledge, discipline and confidence — from junior foundations to senior focus."
        image="/images/hero.jpg"
      />

      {/* Programmes */}
      <section className="section bg-royal">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="Classes Currently Offered"
              title="Two levels, one clear purpose"
              text="The school currently offers admission into the following classes. Further classes and academic information will be added as approved by the school."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {PROGRAMMES.map((programme, index) => {
              const Icon = programmeIcons[programme.icon]
              return (
                <Reveal key={programme.level} delay={index * 100}>
                  <article className="group relative h-full overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-8 transition-all duration-300 hover:-translate-y-1.5 hover:border-academic/30 hover:shadow-premium sm:p-10">
                    <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-academic/[0.05] transition-transform duration-500 group-hover:scale-150" aria-hidden="true" />
                    <div className="relative">
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-royal to-academic text-white shadow-[0_12px_26px_-14px_rgba(26,17,122,0.8)]">
                          <Icon size={24} />
                        </span>
                        <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-academic-200 ring-1 ring-white/10">
                          {programme.levelShort}
                        </span>
                      </div>

                      <h2 className="mt-7 text-2xl">{programme.level}</h2>
                      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-slate-300">
                        {programme.description}
                      </p>

                      <div className="mt-7">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                          Classes
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          {programme.classes.map((name) => (
                            <span
                              key={name}
                              className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-[13px] font-bold text-white"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        to="/admissions/apply"
                        className="mt-8 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-academic-200 transition-colors hover:text-academic-200"
                      >
                        Apply for {programme.classes[0]}
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>

          <Reveal delay={120}>
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-academic/15 bg-academic/[0.04] p-5 sm:items-center">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-academic/10 text-academic-200">
                <BookMarked size={16} />
              </span>
              <p className="text-[13px] leading-relaxed text-slate-300">
                Examination affiliations, subject offerings and qualifications will be
                published here only after they are confirmed by the school. No academic
                claims are made on this website beyond the classes currently offered.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Approach */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="How We Teach"
              title="A classroom culture built on understanding"
              text="Good results begin with good habits — and good teaching. Our approach is deliberate, supportive and consistent."
              align="center"
              className="mx-auto text-center"
            />
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {approach.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 70}>
                <article className="group flex h-full gap-5 rounded-3xl bg-white/[0.04] p-6 shadow-card ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-premium sm:p-7">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-academic/15 text-academic-200 transition-colors group-hover:bg-academic group-hover:text-white">
                    <Icon size={21} />
                  </span>
                  <div>
                    <h3 className="text-[1.08rem] leading-snug">{title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Islamic learning */}
      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <div className="relative mx-auto max-w-[500px] lg:mx-0">
                <div className="overflow-hidden rounded-[28px] shadow-premium">
                  <img
                    src="/images/quran.jpg"
                    alt="Students reading the Qur’an together in a bright classroom"
                    loading="lazy"
                    className="aspect-[4/3.4] w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-5 -right-3 rounded-2xl bg-royal-800 px-5 py-4 shadow-premium ring-1 ring-academic/30">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                    Integrated into school life
                  </p>
                  <p className="mt-1 font-display text-[17px] text-white">
                    Islamic upbringing
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <SectionHeading
                eyebrow="Islamic Education"
                title="Faith taught with understanding"
                text="Islamic upbringing at Pathfinders is not an add-on. It is part of how the school day is structured and how students are guided."
              />
              <ul className="mt-7 space-y-4">
                {[
                  'Qur’anic study and Islamic knowledge taught as part of school life.',
                  'Guidance on worship, conduct and the everyday practice of faith.',
                  'An environment where Islamic values shape relationships and discipline.',
                  'Teachers who model the character they seek to build.',
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-[14px] leading-relaxed text-slate-200">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-academic" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <CTABand
        eyebrow="Admissions"
        title="Study where knowledge and faith grow together"
        text="Applications are invited into JSS 1–2 and SSS 1–2. Complete the online form to begin the process."
      />
    </>
  )
}
