import { ArrowUpRight, BookOpen, CalendarDays, Camera, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import GalleryGrid from '../components/GalleryGrid'
import CTABand from '../components/CTABand'
import usePageMeta from '../hooks/usePageMeta'
import { GALLERY } from '../data/site'

const lifeAreas = [
  {
    icon: BookOpen,
    title: 'Classroom learning',
    text: 'Focused lessons, practical work and a culture of asking good questions.',
  },
  {
    icon: Users,
    title: 'Community & mentorship',
    text: 'Teachers and students who know one another and support one another.',
  },
  {
    icon: CalendarDays,
    title: 'Events & activities',
    text: 'Assembly, school events and activities that build confidence and belonging.',
  },
]

export default function SchoolLife() {
  usePageMeta(
    'School Life & Gallery',
    'A glimpse of daily life at Pathfinders Islamic Model Schools, Ilorin — classroom learning, Islamic education, school events and campus life.'
  )

  return (
    <>
      <PageHero
        breadcrumb="School Life"
        eyebrow="Life at Pathfinders"
        title="School Life & Gallery"
        text="Learning, worship, activity and friendship — the everyday rhythm of our school community."
        image="/images/assembly.jpg"
      />

      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="More Than Lessons"
                title="A school community where students belong"
                text="Education happens in classrooms, but it is shaped by the whole school day — how students interact, how they are guided and how they take part in the life of the school."
              />
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-3">
              {lifeAreas.map(({ icon: Icon, title, text }, index) => (
                <Reveal key={title} delay={index * 80}>
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-academic-200 shadow-sm ring-1 ring-white/10">
                      <Icon size={18} />
                    </span>
                    <h3 className="mt-4 text-[14px] text-white">{title}</h3>
                    <p className="mt-2 text-[12px] leading-relaxed text-slate-400">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal className="mt-14 flex items-center gap-3 border-t border-white/10 pt-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-academic/15 text-academic-200">
              <Camera size={18} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                Photo Gallery
              </p>
              <h2 className="mt-1 text-2xl sm:text-[1.8rem]">Moments from around the school</h2>
            </div>
          </Reveal>

          <Reveal delay={80} className="mt-8">
            <GalleryGrid items={GALLERY} showFilters />
          </Reveal>

          <Reveal delay={120}>
            <p className="mt-8 text-center text-[12px] leading-relaxed text-slate-400">
              Gallery images are representative placeholders and will be replaced with
              authentic school photographs supplied by the school.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-royal-800 py-14">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                Stay Updated
              </p>
              <h2 className="mt-2 text-2xl">See what is happening at school</h2>
              <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-slate-400">
                School events, activities and announcements are shared in our news section.
              </p>
            </div>
            <Link to="/news" className="btn-primary shrink-0">
              News & Events
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <div className="pt-20 sm:pt-24">
        <CTABand />
      </div>
    </>
  )
}
