import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  Eye,
  GraduationCap,
  HeartHandshake,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react'
import Crest from '../components/Crest'
import { Editable, EditableImage } from '../content/Editable'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import GalleryGrid from '../components/GalleryGrid'
import NewsCard from '../components/NewsCard'
import usePageMeta from '../hooks/usePageMeta'
import {
  ADMISSION_CLASSES,
  FEATURES,
  GALLERY,
  NEWS,
  PROGRAMMES,
} from '../data/site'

const iconMap = {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  HeartHandshake,
  Layers,
  Compass,
}

const heroHighlights = [
  { icon: GraduationCap, label: 'Academic Excellence' },
  { icon: BookOpen, label: 'Islamic Upbringing' },
  { icon: ShieldCheck, label: 'Character Development' },
]

export default function Home() {
  const [showGallery, setShowGallery] = useState(false)

  usePageMeta(
    'Building Knowledge, Nurturing Faith, Shaping Tomorrow',
    'Pathfinders Islamic Model Schools, Ilorin — a secondary school combining quality conventional education with sound Islamic upbringing. Admissions into JSS 1–3 and SSS 1–3.'
  )

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-royal via-royal to-royal-800 pb-16 pt-[128px] text-white sm:pb-24 sm:pt-[174px] lg:pb-28">
        <div className="pointer-events-none absolute inset-0 pattern-arch opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-32 top-24 h-[26rem] w-[26rem] rounded-full bg-academic/25 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[30rem] w-[30rem] rounded-full bg-royal-400/25 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-8 top-40 hidden h-56 w-56 pattern-dots opacity-30 lg:block"
          aria-hidden="true"
        />

        <div className="container-x relative">
          <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 xl:gap-16">
            <div className="animate-fade-up">
              <Editable id="home.hero.eyebrow" as="p" className="eyebrow-light" />

              <h1 className="mt-6 text-balance text-[2.5rem] leading-[1.04] tracking-[-0.025em] text-white sm:text-[3.2rem] lg:text-[3.7rem] xl:text-[4.1rem]">
                <span className="block">
                  <Editable id="home.hero.title1" />
                </span>
                <span className="block italic text-academic-200">
                  <Editable id="home.hero.title2" />
                </span>
                <span className="relative inline-block">
                  <Editable id="home.hero.title3" />
                  <svg
                    viewBox="0 0 300 14"
                    preserveAspectRatio="none"
                    className="absolute -bottom-1.5 left-0 h-2.5 w-full text-academic-300/70"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 10C60 3 140 2 298 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <Editable
                id="home.hero.text"
                as="p"
                className="mt-7 max-w-xl text-[15px] leading-[1.85] text-white/65 sm:text-[16.5px]"
              />

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/admissions/apply" className="btn-white">
                  Apply for Admission
                  <ArrowUpRight size={17} />
                </Link>
                <Link to="/about" className="btn-ghost-light">
                  Discover Our School
                  <ArrowRight size={17} />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">Portals</span>
                {[
                  { to: '/admin', label: 'Admin' },
                  { to: '/staff', label: 'Staff' },
                  { to: '/portal', label: 'Student' },
                ].map((portal) => (
                  <Link
                    key={portal.to}
                    to={portal.to}
                    className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    {portal.label}
                  </Link>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-white/10 pt-6">
                {heroHighlights.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-academic-200 ring-1 ring-white/10">
                      <Icon size={15} />
                    </span>
                    <span className="text-[12px] font-semibold text-white/85">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero crest — circular badge with orbiting rings */}
            <div className="relative mx-auto flex w-full max-w-md animate-fade-in flex-col items-center gap-10 lg:max-w-none">
              <div className="relative flex items-center justify-center py-6">
                <div
                  className="absolute h-[17rem] w-[17rem] rounded-full border border-white/10 sm:h-[21rem] sm:w-[21rem]"
                  aria-hidden="true"
                />
                <div
                  className="absolute h-[14.5rem] w-[14.5rem] animate-spin-slow rounded-full border border-dashed border-academic/35 sm:h-[18.5rem] sm:w-[18.5rem]"
                  aria-hidden="true"
                />
                <div
                  className="absolute h-[22rem] w-[22rem] rounded-full bg-academic/20 blur-[70px]"
                  aria-hidden="true"
                />

                <Crest glow className="relative h-48 w-48 sm:h-64 sm:w-64 lg:h-[15rem] lg:w-[15rem]" />

                <span
                  className="absolute right-2 top-4 hidden h-2.5 w-2.5 rounded-full bg-academic-200 shadow-[0_0_18px_4px_rgba(35,115,172,0.55)] sm:block"
                  aria-hidden="true"
                />
                <span
                  className="absolute bottom-6 left-4 hidden h-2 w-2 rounded-full bg-academic shadow-[0_0_18px_4px_rgba(35,115,172,0.45)] sm:block"
                  aria-hidden="true"
                />
              </div>

              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-academic-200">
                <Sparkles size={13} />
                Ilorin · Kwara State
              </p>

              <div className="flex items-center gap-3.5 rounded-2xl bg-royal-800/95 p-4 pr-6 shadow-premium ring-1 ring-academic/40 backdrop-blur">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-academic text-white">
                  <GraduationCap size={20} />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-white">JSS 1 – 3 &amp; SSS 1 – 3</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-academic-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-academic" />
                    Admission applications open
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Motto strip */}
      <div className="relative overflow-hidden bg-royal py-3.5 text-white">
        <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="flex items-center gap-8">
                  <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/85">
                    Building Knowledge
                  </span>
                  <span className="text-academic-300">✦</span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/85">
                    Nurturing Faith
                  </span>
                  <span className="text-academic-300">✦</span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/85">
                    Shaping Tomorrow
                  </span>
                  <span className="text-academic-300">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <section className="section relative overflow-hidden bg-royal-800">
        <div className="container-x">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal className="relative order-2 lg:order-1">
              <div className="relative mx-auto max-w-[520px] lg:mx-0">
                <div className="overflow-hidden rounded-[28px] shadow-premium">
                  <EditableImage
                    id="home.about.image"
                    loading="lazy"
                    className="aspect-[4/3.6] w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-10 -right-2 w-40 overflow-hidden rounded-2xl border-[6px] border-royal-800 shadow-card sm:-right-6 sm:w-52">
                  <EditableImage
                    id="home.about.imageSmall"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="absolute -left-3 -top-3 -z-10 h-full w-full rounded-[28px] border border-academic/25" />
                <div className="absolute -left-5 top-8 hidden h-24 w-24 pattern-dots opacity-50 sm:block" />
              </div>
            </Reveal>

            <Reveal delay={100} className="order-1 lg:order-2">
              <SectionHeading
                eyebrow={<Editable id="home.about.eyebrow" />}
                title={<Editable id="home.about.title" />}
                text={<Editable id="home.about.text" />}
              />

              <Editable
                id="home.about.body"
                as="p"
                className="mt-5 text-[14.5px] leading-[1.85] text-slate-300"
              />

              <ul className="mt-7 space-y-3.5">
                {[
                  'Conventional secondary education, taught with care',
                  'Islamic knowledge and upbringing, lived daily',
                  'Character formation and moral discipline',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-academic/10 text-academic-200">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="text-[14px] font-medium text-slate-200">{item}</span>
                  </li>
                ))}
              </ul>

              <Link to="/about" className="btn-primary mt-9">
                Read More About Us
                <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section bg-royal">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="Our Direction"
              title="Vision & Mission"
              align="center"
              className="mx-auto text-center"
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Reveal>
              <article className="relative h-full overflow-hidden rounded-[28px] bg-royal-750 p-8 text-white shadow-premium ring-1 ring-academic/30 sm:p-10">
                <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-academic-200 ring-1 ring-white/15">
                      <Eye size={24} />
                    </span>
                  </div>
                  <h3 className="mt-7 text-2xl text-white sm:text-[1.7rem]">Our Vision</h3>
                  <Editable
                    id="home.vision.statement"
                    as="p"
                    className="mt-4 max-w-md font-display text-lg italic leading-relaxed text-white/60"
                  />
                  <div className="mt-8 h-px w-16 bg-academic-200/50" />
                </div>
              </article>
            </Reveal>

            <Reveal delay={100}>
              <article className="relative h-full overflow-hidden rounded-[28px] bg-academic p-8 text-white shadow-premium sm:p-10">
                <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
                      <Target size={24} />
                    </span>
                  </div>
                  <h3 className="mt-7 text-2xl text-white sm:text-[1.7rem]">Our Mission</h3>
                  <Editable
                    id="home.mission.statement"
                    as="p"
                    className="mt-4 max-w-md font-display text-lg italic leading-relaxed text-white/60"
                  />
                  <div className="mt-8 h-px w-16 bg-white/40" />
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Why Pathfinders"
              title="An education that shapes the whole person"
              text="Four commitments sit at the heart of our school — in the classroom, in worship and in everyday conduct."
            />
            <Link
              to="/academics"
              className="group hidden shrink-0 items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.12em] text-academic-200 transition-colors hover:text-white md:inline-flex"
            >
              Explore academics
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => {
              const Icon = iconMap[feature.icon]
              return (
                <Reveal key={feature.title} delay={index * 80}>
                  <article className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-academic/30 hover:shadow-premium">
                    <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-white/[0.08] transition-colors group-hover:text-white/15">
                      0{index + 1}
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/15 text-academic-200 transition-all duration-300 group-hover:bg-academic group-hover:text-white">
                      <Icon size={22} />
                    </span>
                    <h3 className="mt-6 text-[1.15rem] leading-snug">{feature.title}</h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{feature.text}</p>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-academic/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Programmes */}
      <section className="section relative overflow-hidden bg-royal">
        <div className="pointer-events-none absolute inset-0 pattern-arch opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-academic/25 blur-[100px]"
          aria-hidden="true"
        />
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="Academic Programmes"
                title="A clear path from foundation to focus"
                text="Our secondary programme is organised into junior and senior levels, with each class building knowledge, confidence and discipline."
                light
              />
              <div className="mt-8 flex flex-wrap gap-2">
                {ADMISSION_CLASSES.map((name) => (
                  <span
                    key={name}
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11.5px] font-bold text-white/80"
                  >
                    {name}
                  </span>
                ))}
              </div>
              <Link to="/academics" className="btn-ghost-light mt-8">
                View Academic Programmes
                <ArrowRight size={16} />
              </Link>
            </Reveal>

            <div className="space-y-5">
              {PROGRAMMES.map((programme, index) => {
                const Icon = iconMap[programme.icon]
                return (
                  <Reveal key={programme.level} delay={index * 100}>
                    <article className="group relative overflow-hidden rounded-3xl bg-white/[0.04] p-6 shadow-card ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-premium sm:p-8">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-royal to-academic text-white shadow-[0_10px_24px_-12px_rgba(26,17,122,0.7)]">
                          <Icon size={24} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-[1.3rem]">{programme.level}</h3>
                            <span className="rounded-full bg-academic/10 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-academic-200">
                              {programme.levelShort}
                            </span>
                          </div>
                          <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-300">
                            {programme.description}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {programme.classes.map((name) => (
                              <span
                                key={name}
                                className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-[11.5px] font-bold text-white ring-1 ring-white/10"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="School Life"
              title="Moments from our school community"
              text="Learning, worship, activity and friendship — a glimpse of daily life at Pathfinders."
            />
            <button
              type="button"
              onClick={() => setShowGallery((value) => !value)}
              aria-expanded={showGallery}
              className="btn-outline shrink-0"
            >
              {showGallery ? 'Hide Gallery' : 'View Full Gallery'}
              <ArrowRight
                size={16}
                className={`transition-transform ${showGallery ? 'rotate-90' : ''}`}
              />
            </button>
          </Reveal>

          {showGallery ? (
            <Reveal delay={80} className="mt-11">
              <GalleryGrid items={GALLERY} className="animate-fade-in" />
            </Reveal>
          ) : (
            <div className="mt-11 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center text-[13px] text-slate-400">
              Click “View Full Gallery” to reveal the photos from our school community.
            </div>
          )}
        </div>
      </section>

      {/* Admissions CTA */}
      <section className="relative overflow-hidden bg-royal py-4 sm:py-6">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[32px] bg-royal-750 px-6 py-12 text-white ring-1 ring-academic/30 sm:px-10 sm:py-14 lg:px-16">
            <div className="pointer-events-none absolute inset-0 pattern-arch opacity-80" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-academic/30 blur-[90px]"
              aria-hidden="true"
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <span className="eyebrow-light">Admissions</span>
                <Editable
                  id="home.admissions.title"
                  as="h2"
                  className="mt-5 max-w-2xl text-balance text-3xl leading-[1.12] text-white sm:text-4xl lg:text-[2.9rem]"
                />
                <Editable
                  id="home.admissions.text"
                  as="p"
                  className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-white/65"
                />

                <div className="mt-7 flex flex-wrap gap-2">
                  {ADMISSION_CLASSES.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11.5px] font-semibold text-white/80"
                    >
                      {name}
                    </span>
                  ))}
                  <span className="rounded-full border border-academic-200/30 bg-academic/20 px-3.5 py-1.5 text-[11.5px] font-semibold text-academic-100">
                    Now accepting applications
                  </span>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link to="/admissions/apply" className="btn-white">
                    Apply for Admission
                    <ArrowUpRight size={17} />
                  </Link>
                  <Link to="/admissions" className="btn-ghost-light">
                    How Admission Works
                  </Link>
                </div>
              </div>

              <div className="mx-auto grid w-full max-w-[380px] grid-cols-2 gap-4 lg:ml-auto">
                {[
                  { id: 'home.admissions.headboy.image', role: 'Head Boy' },
                  { id: 'home.admissions.headgirl.image', role: 'Head Girl' },
                ].map((student) => (
                  <figure key={student.id} className="relative">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-t-[90px] rounded-b-[18px] ring-1 ring-white/20">
                      <EditableImage
                        id={student.id}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-royal/50 to-transparent" />
                    </div>
                    <figcaption className="mt-3 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                        Student Leadership
                      </p>
                      <p className="mt-0.5 text-[13px] font-semibold text-white">{student.role}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portals */}
      <section className="section bg-royal-800 pt-16 sm:pt-20">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="School Portals"
              title="One place for every member of the school"
              text="Administrators, staff and students can sign in to their own portal."
            />
          </Reveal>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                to: '/admin',
                icon: ShieldCheck,
                title: 'Admin Portal',
                text: 'Manage admissions, staff, students, results, signatures and the school website.',
              },
              {
                to: '/staff',
                icon: BookOpen,
                title: 'Staff Portal',
                text: 'Class teachers manage their classes and students; subject teachers see their assignments.',
              },
              {
                to: '/portal',
                icon: UserRound,
                title: 'Student Portal',
                text: 'Students check their profile, practice quizzes and published term results.',
              },
            ].map((portal, index) => {
              const Icon = portal.icon
              return (
                <Reveal key={portal.to} delay={index * 60}>
                  <Link
                    to={portal.to}
                    className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-academic-300/40 hover:bg-white/[0.07]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-academic/15 text-academic-200">
                      <Icon size={20} />
                    </span>
                    <h3 className="mt-4 text-[1.15rem] text-white">{portal.title}</h3>
                    <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-slate-400">{portal.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-academic-200">
                      Sign in <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* News */}
      <section className="section bg-royal-800 pt-16 sm:pt-20">
        <div className="container-x">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="News & Announcements"
              title="The latest from Pathfinders"
              text="Placeholder announcements show how school news will appear. Official updates will replace these before launch."
            />
            <Link to="/news" className="btn-outline shrink-0">
              All News & Events
              <ArrowRight size={16} />
            </Link>
          </Reveal>

          <div className="mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NEWS.slice(0, 3).map((item, index) => (
              <Reveal key={item.slug} delay={index * 80}>
                <NewsCard item={item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
