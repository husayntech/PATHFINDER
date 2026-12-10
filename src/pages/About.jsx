import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Target,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import CTABand from '../components/CTABand'
import usePageMeta from '../hooks/usePageMeta'
import { VALUES } from '../data/site'

const pillars = [
  {
    icon: GraduationCap,
    title: 'Quality conventional education',
    text: 'A structured secondary curriculum taught with clarity, purpose and high expectations of every student.',
  },
  {
    icon: BookOpen,
    title: 'Authentic Islamic upbringing',
    text: 'Islamic knowledge and practice integrated into school life, so faith is understood rather than merely observed.',
  },
  {
    icon: ShieldCheck,
    title: 'Moral discipline',
    text: 'Consistent guidance and clear expectations that help students grow into honest and responsible young adults.',
  },
  {
    icon: HeartHandshake,
    title: 'A supportive community',
    text: 'Teachers who know their students, and a school culture where each child is encouraged to learn and belong.',
  },
]

export default function About() {
  usePageMeta(
    'About Us',
    'Discover Pathfinders Islamic College, Ilorin — a secondary school combining quality conventional education with authentic Islamic upbringing.'
  )

  return (
    <>
      <PageHero
        breadcrumb="About Us"
        eyebrow="About Our School"
        title="Discover Pathfinders"
        text="A secondary educational institution in Ilorin, Kwara State, committed to combining conventional education with Islamic upbringing."
      />

      {/* Introduction */}
      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            <Reveal>
              <SectionHeading
                eyebrow="Who We Are"
                title="Knowledge and character, built together"
              />
              <div className="prose-school mt-6 space-y-5">
                <p>
                  Pathfinders Islamic College is a secondary school in Ilorin, Kwara State,
                  bringing together quality conventional education and sound Islamic
                  upbringing within a single learning community.
                </p>
                <p>
                  We serve families who want more than academic instruction. Our students
                  are taught to think carefully, behave honourably and understand their
                  faith — supported by teachers who take a genuine interest in their
                  progress and wellbeing.
                </p>
                <p>
                  Our educational philosophy rests on a simple conviction: knowledge and
                  character belong together. What a student learns should shape how they
                  think, how they treat others and how they live.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/academics" className="btn-primary">
                  Explore Academics
                  <ArrowRight size={16} />
                </Link>
                <Link to="/admissions" className="btn-outline">
                  Admissions Information
                </Link>
              </div>
            </Reveal>

            <Reveal delay={100} className="relative">
              <div className="relative mx-auto max-w-[520px] lg:mx-0">
                <div className="overflow-hidden rounded-[30px] shadow-premium">
                  <img
                    src="/images/about.jpg"
                    alt="The school courtyard with classroom buildings, trees and covered walkways"
                    loading="lazy"
                    className="aspect-[4/4.2] w-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -left-4 max-w-[220px] rounded-2xl bg-royal-750 p-5 text-white shadow-premium ring-1 ring-academic/30 sm:-left-8">
                  <p className="font-display text-[17px] leading-snug">
                    Building Knowledge. Nurturing Faith. Shaping Tomorrow.
                  </p>
                  <div className="mt-3 h-px w-10 bg-academic-200/60" />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="Our Educational Philosophy"
              title="Four commitments that shape our school"
              text="These principles guide how we teach, how we mentor and how we expect our students to carry themselves."
              align="center"
              className="mx-auto text-center"
            />
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 70}>
                <article className="group h-full rounded-3xl bg-white/[0.04] p-7 shadow-card ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-premium">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/15 text-academic-200 transition-colors duration-300 group-hover:bg-academic group-hover:text-white">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-6 text-[1.1rem] leading-snug">{title}</h3>
                  <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <article className="relative h-full overflow-hidden rounded-[28px] bg-royal-750 p-8 text-white shadow-premium ring-1 ring-academic/30 sm:p-11">
                <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                <div className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-academic-200 ring-1 ring-white/15">
                    <Eye size={22} />
                  </span>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl text-white sm:text-[1.75rem]">Our Vision</h2>
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55">
                      Awaiting official statement
                    </span>
                  </div>
                  <p className="mt-4 font-display text-[19px] italic leading-relaxed text-white/60">
                    “The school’s official vision statement will be published here once
                    approved by the school leadership.”
                  </p>
                </div>
              </article>
            </Reveal>

            <Reveal delay={100}>
              <article className="relative h-full overflow-hidden rounded-[28px] bg-academic p-8 text-white shadow-premium sm:p-11">
                <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                <div className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
                    <Target size={22} />
                  </span>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl text-white sm:text-[1.75rem]">Our Mission</h2>
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55">
                      Awaiting official statement
                    </span>
                  </div>
                  <p className="mt-4 font-display text-[19px] italic leading-relaxed text-white/60">
                    “The school’s official mission statement will be published here once
                    approved by the school leadership.”
                  </p>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values + image */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal className="order-2 lg:order-1">
              <div className="relative mx-auto max-w-[480px] lg:mx-0">
                <div className="overflow-hidden rounded-[28px] shadow-premium">
                  <img
                    src="/images/teachers.jpg"
                    alt="A teacher guiding two students in a school corridor"
                    loading="lazy"
                    className="aspect-[4/3.6] w-full object-cover"
                  />
                </div>
                <div className="absolute -right-3 -top-4 -z-10 h-full w-full rounded-[28px] border border-academic/25" />
              </div>
            </Reveal>

            <Reveal delay={100} className="order-1 lg:order-2">
              <SectionHeading
                eyebrow="What We Stand For"
                title="Values our students carry for life"
                text="Our school culture is built on principles that extend well beyond the classroom."
              />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {VALUES.map((value) => (
                  <div
                    key={value.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
                  >
                    <div className="flex items-center gap-2 text-academic-200">
                      <Check size={15} strokeWidth={3} />
                      <h3 className="text-[15px] text-white">{value.title}</h3>
                    </div>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">{value.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CTABand />
    </>
  )
}
