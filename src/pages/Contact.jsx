import { Link } from 'react-router-dom'
import {
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  School,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import usePageMeta from '../hooks/usePageMeta'
import {
  ADMISSIONS_PHONE,
  MAP_DIRECTIONS_URL,
  MAP_EMBED_SRC,
  PHONE,
  SCHOOL,
  whatsappLink,
} from '../data/site'

export default function Contact() {
  usePageMeta(
    'Contact Us',
    'Contact Pathfinders Islamic Model Schools, Ilorin — address, telephone, admissions line, school hours and directions.'
  )

  const cards = [
    {
      icon: Phone,
      label: 'Call the school',
      value: PHONE.display,
      href: `tel:${PHONE.tel}`,
      action: 'Call Now',
    },
    {
      icon: School,
      label: 'Admissions office',
      value: ADMISSIONS_PHONE.display,
      href: `tel:${ADMISSIONS_PHONE.tel}`,
      action: 'Call Admissions',
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp enquiry',
      value: 'Message us directly',
      href: whatsappLink(),
      action: 'Open WhatsApp',
      external: true,
    },
  ]

  return (
    <>
      <PageHero
        breadcrumb="Contact"
        eyebrow="Get in Touch"
        title="Contact the College"
        text="We are happy to answer questions about the school, admissions and visiting. Reach us by phone or WhatsApp, or use the directions below."
      />

      {/* Contact cards */}
      <section className="bg-royal-800 pb-4 pt-16 sm:pt-20">
        <div className="container-x">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ icon: Icon, label, value, href, action, external }, index) => (
              <Reveal key={label} delay={index * 80}>
                <div className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-academic/30 hover:shadow-premium">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/15 text-academic-200 transition-colors group-hover:bg-academic group-hover:text-white">
                    <Icon size={21} />
                  </span>
                  <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                    {label}
                  </p>
                  <p className="mt-2 text-[17px] font-semibold text-white">{value}</p>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-academic-200 transition-colors hover:text-academic-200"
                  >
                    {action}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Address + map */}
      <section className="section bg-royal">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="Visit Us"
                title="Find the school in Ilorin"
                text="Pathfinders Islamic Model Schools is located off Unity Road, behind Gomola Complex, in Ilorin, Kwara State."
              />

              <div className="mt-8 space-y-5">
                <div className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-academic-200">
                    <MapPin size={19} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      Address
                    </p>
                    <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-slate-200">
                      {SCHOOL.address}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-academic-200">
                    <Clock size={19} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      School Hours
                    </p>
                    <p className="mt-1.5 text-[14px] text-slate-200">{SCHOOL.hours}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={`tel:${PHONE.tel}`} className="btn-primary">
                  <Phone size={16} />
                  Call Us
                </a>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MessageCircle size={16} />
                  WhatsApp Enquiry
                </a>
              </div>
              <a
                href={MAP_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.1em] text-academic-200 transition-colors hover:text-academic-200"
              >
                <Navigation size={14} />
                Get Directions
              </a>
            </Reveal>

            <Reveal delay={100}>
              <div className="relative overflow-hidden rounded-[28px] shadow-premium ring-1 ring-white/10">
                <iframe
                  title="Google Map showing the location of Pathfinders Islamic Model Schools, Ilorin"
                  src={MAP_EMBED_SRC}
                  className="h-[380px] w-full border-0 sm:h-[460px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-royal-900/80 to-transparent p-5">
                  <div className="pointer-events-auto">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                      Pathfinders Islamic Model Schools
                    </p>
                    <p className="mt-0.5 text-[12px] text-white/75">Ilorin, Kwara State</p>
                  </div>
                  <a
                    href={MAP_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-academic px-4 py-2 text-[11px] font-bold text-white transition-colors hover:bg-academic-400"
                  >
                    <Navigation size={13} />
                    Directions
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Admissions prompt */}
      <section className="bg-royal-800 py-14">
        <div className="container-x">
          <div className="grid gap-6 rounded-3xl bg-white/[0.04] p-7 shadow-card ring-1 ring-white/10 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                Admissions
              </p>
              <h2 className="mt-2 text-2xl sm:text-[1.8rem]">Ready to apply?</h2>
              <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-slate-400">
                Applications are open for JSS 1–3 and SSS 1–2. Complete the online application
                form, or call the admissions line if you would prefer to speak with us first.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={`tel:${ADMISSIONS_PHONE.tel}`} className="btn-outline">
                <Phone size={15} />
                {ADMISSIONS_PHONE.display}
              </a>
              <Link to="/admissions/apply" className="btn-primary">
                Apply Online
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
