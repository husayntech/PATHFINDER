import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, Facebook, Instagram, MapPin, MessageCircle, Phone, Twitter } from 'lucide-react'
import Logo from './Logo'
import {
  ADMISSIONS_PHONE,
  MAP_DIRECTIONS_URL,
  NAV_LINKS,
  PHONE,
  SCHOOL,
  whatsappLink,
} from '../data/site'

const academicLinks = [
  { label: 'Academic Programmes', to: '/academics' },
  { label: 'Class Pages & CBT', to: '/classes' },
  { label: 'Apply for Admission', to: '/apply' },
  { label: 'Admission Process', to: '/admissions' },
  { label: 'Check Application Status', to: '/admissions/status' },
  { label: 'Check Term Results', to: '/results' },
  { label: 'Student Portal', to: '/portal' },
  { label: 'Staff Portal', to: '/staff' },
  { label: 'Admin Portal', to: '/admin' },
]

const socialIcons = { facebook: Facebook, instagram: Instagram, twitter: Twitter }

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-royal-900 text-white">
      <div className="pointer-events-none absolute inset-0 pattern-arch opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-academic/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-x relative">
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-6 max-w-xs text-[13.5px] leading-relaxed text-white/60">
              A secondary school in Ilorin, Kwara State, combining quality conventional
              education with sound Islamic upbringing — building knowledge, nurturing
              faith and shaping tomorrow.
            </p>
            {SCHOOL.socials.length > 0 && (
              <div className="mt-6 flex items-center gap-2">
                {SCHOOL.socials.map((social) => {
                  const Icon = socialIcons[social.type] || Facebook
                  return (
                    <a
                      key={social.url}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-colors hover:border-academic-200 hover:text-white"
                    >
                      <Icon size={15} />
                    </a>
                  )
                })}
              </div>
            )}
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-academic-200">
              <span className="h-1.5 w-1.5 rounded-full bg-academic-200" />
              Knowledge · Faith · Excellence
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[13.5px] text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">
              Admissions & Academics
            </h3>
            <ul className="mt-5 space-y-3">
              {academicLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[13.5px] text-white/60 transition-colors hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">
              Contact
            </h3>
            <ul className="mt-5 space-y-4 text-[13.5px] text-white/60">
              <li className="flex gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-academic-200" />
                <a
                  href={MAP_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-relaxed transition-colors hover:text-white"
                >
                  {SCHOOL.address}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone size={16} className="mt-0.5 shrink-0 text-academic-200" />
                <span className="flex flex-col gap-1">
                  <a href={`tel:${PHONE.tel}`} className="transition-colors hover:text-white">
                    {PHONE.display}
                  </a>
                  <a
                    href={`tel:${ADMISSIONS_PHONE.tel}`}
                    className="transition-colors hover:text-white"
                  >
                    {ADMISSIONS_PHONE.display} · Admissions
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock size={16} className="mt-0.5 shrink-0 text-academic-200" />
                <span>{SCHOOL.hours}</span>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-academic-200 transition-colors hover:text-white"
                >
                  <MessageCircle size={15} />
                  WhatsApp enquiry
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-7 text-[11.5px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Pathfinders Islamic Model Schools, Ilorin. All rights reserved.
          </p>
          <p className="tracking-wide">Building Knowledge. Nurturing Faith. Shaping Tomorrow.</p>
        </div>
      </div>
    </footer>
  )
}
