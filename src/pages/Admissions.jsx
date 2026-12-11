import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Phone,
  School,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { EditableImage } from '../content/Editable'
import usePageMeta from '../hooks/usePageMeta'
import {
  ADMISSION_CLASSES,
  ADMISSION_STEPS,
  ADMISSIONS_PHONE,
  PROGRAMMES,
  whatsappLink,
} from '../data/site'

export default function Admissions() {
  usePageMeta(
    'Admissions',
    'Admissions at Pathfinders Islamic College, Ilorin. Apply online for JSS 1–2 and SSS 1–2. Submitting an application does not automatically mean admission is granted.'
  )

  return (
    <>
      <PageHero
        breadcrumb="Admissions"
        eyebrow="Admissions"
        title="Give Your Child a Foundation for Knowledge, Faith and Excellence."
        text="Begin your child’s educational journey with Pathfinders Islamic College. We welcome parents and guardians seeking quality secondary education combined with Islamic upbringing."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/admissions/apply" className="btn-white">
            Apply for Admission
            <ArrowUpRight size={17} />
          </Link>
          <a href={`tel:${ADMISSIONS_PHONE.tel}`} className="btn-ghost-light">
            <Phone size={16} />
            {ADMISSIONS_PHONE.display}
          </a>
        </div>
      </PageHero>

      {/* Head students */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="Student Leadership"
              title="Meet our head students"
              text="The head boy and head girl represent the student body and model the values of our school community."
              align="center"
              className="mx-auto text-center"
            />
          </Reveal>

          <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
            {[
              { id: 'admissions.headboy.image', role: 'Head Boy' },
              { id: 'admissions.headgirl.image', role: 'Head Girl' },
            ].map((student, index) => (
              <Reveal key={student.id} delay={index * 100}>
                <figure className="group overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.04] shadow-card">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <EditableImage
                      id={student.id}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-royal/90 via-royal/10 to-transparent"
                      aria-hidden="true"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 p-6">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                        Student Leadership
                      </span>
                      <p className="mt-1 font-display text-xl text-white">{student.role}</p>
                    </figcaption>
                  </div>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What is offered */}
      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="Admission Information"
                title="Classes currently open for admission"
                text="The school currently offers admission into Junior Secondary School (JSS 1–2) and Senior Secondary School (SSS 1–2)."
              />

              <div className="mt-8 space-y-4">
                {PROGRAMMES.map((programme) => (
                  <div
                    key={programme.level}
                    className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-academic-200 ring-1 ring-white/10">
                        <School size={18} />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                          {programme.levelShort}
                        </p>
                        <p className="mt-0.5 text-[14px] font-semibold text-white">
                          {programme.level}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      {programme.classes.map((name) => (
                        <span
                          key={name}
                          className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-[11.5px] font-bold text-academic-200 ring-1 ring-white/10"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-academic/15 bg-academic/[0.04] p-4">
                <CalendarCheck size={17} className="mt-0.5 shrink-0 text-academic-200" />
                <p className="text-[12.5px] leading-relaxed text-slate-300">
                  Submitting an application does not mean admission has been granted.
                  Every application is reviewed, and the admissions office will contact
                  the family directly.
                </p>
              </div>
            </Reveal>

            {/* Apply card */}
            <Reveal delay={100}>
              <div className="relative overflow-hidden rounded-[28px] bg-royal-750 p-8 text-white shadow-premium ring-1 ring-academic/30 sm:p-10">
                <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                <div className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-academic-200 ring-1 ring-white/15">
                    <ClipboardList size={22} />
                  </span>
                  <h2 className="mt-6 text-2xl text-white sm:text-[1.9rem]">Apply online</h2>
                  <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-white/60">
                    Complete the application form with the student’s details, parent or
                    guardian information and previous school. You will receive a unique
                    application reference number.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2">
                    {ADMISSION_CLASSES.map((name) => (
                      <span
                        key={name}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/80"
                      >
                        {name}
                      </span>
                    ))}
                  </div>

                  <Link to="/admissions/apply" className="btn-white mt-8 w-full">
                    Start Application
                    <ArrowUpRight size={16} />
                  </Link>

                  <div className="mt-6 grid gap-2 border-t border-white/10 pt-6 text-[12px] text-white/60 sm:grid-cols-2">
                    <a
                      href={`tel:${ADMISSIONS_PHONE.tel}`}
                      className="flex items-center gap-2 transition-colors hover:text-white"
                    >
                      <Phone size={14} className="text-academic-200" />
                      Call admissions
                    </a>
                    <a
                      href={whatsappLink(ADMISSIONS_PHONE.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 transition-colors hover:text-white"
                    >
                      <MessageCircle size={14} className="text-academic-200" />
                      WhatsApp us
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow="How Admission Works"
              title="Three clear steps"
              text="A straightforward process, with direct communication from the admissions office at every stage."
              align="center"
              className="mx-auto text-center"
            />
          </Reveal>

          <div className="relative mt-14 grid gap-6 lg:grid-cols-3">
            <div
              className="absolute left-0 right-0 top-[52px] hidden h-px bg-gradient-to-r from-transparent via-academic/30 to-transparent lg:block"
              aria-hidden="true"
            />
            {ADMISSION_STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 110}>
                <article className="relative h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-premium sm:p-8">
                  <div className="relative flex items-center justify-between">
                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-academic font-display text-lg font-semibold text-white shadow-[0_12px_26px_-14px_rgba(26,17,122,0.8)]">
                      {step.number}
                    </span>
                    {index < ADMISSION_STEPS.length - 1 && (
                      <ArrowRight size={18} className="text-academic-200/40 lg:hidden" />
                    )}
                  </div>
                  <h3 className="mt-6 text-xl">{step.title}</h3>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-slate-300">{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="mx-auto mt-10 flex max-w-2xl items-start gap-3 rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-academic-200" />
              <p className="text-[12.5px] leading-relaxed text-slate-300">
                <strong className="font-semibold text-white">Please note:</strong>{' '}
                an application is a request for consideration, not an offer of admission.
                Admission is confirmed only after the school has reviewed the application
                and communicated its decision to the family.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Enquiries */}
      <section className="bg-royal py-16 sm:py-20">
        <div className="container-x">
          <div className="grid gap-8 rounded-[28px] border border-white/10 bg-white/[0.04] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                Admissions Enquiries
              </p>
              <h2 className="mt-3 text-2xl sm:text-[1.9rem]">Speak with the admissions office</h2>
              <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-slate-300">
                If you would like to discuss your child’s application before submitting it,
                call or message the admissions line. We are available Monday to Saturday,
                7:40 AM – 4:00 PM.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-[13px] font-semibold text-white">
                <a
                  href={`tel:${ADMISSIONS_PHONE.tel}`}
                  className="flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2.5 ring-1 ring-white/10 transition-colors hover:bg-academic hover:text-white"
                >
                  <Phone size={15} />
                  {ADMISSIONS_PHONE.display}
                </a>
                <a
                  href={whatsappLink(ADMISSIONS_PHONE.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2.5 ring-1 ring-white/10 transition-colors hover:bg-academic hover:text-white"
                >
                  <MessageCircle size={15} />
                  WhatsApp admissions
                </a>
              </div>
            </div>
            <Link to="/admissions/apply" className="btn-primary shrink-0">
              Apply for Admission
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
