import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Clock, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react'
import Logo from './Logo'
import { NAV_LINKS, PHONE, SCHOOL, whatsappLink } from '../data/site'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const linkClass = ({ isActive }) =>
    `relative px-3 py-2 text-[13px] font-semibold transition-colors ${
      isActive ? 'text-royal' : 'text-ink/65 hover:text-royal'
    }`

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Utility bar */}
      <div
        className={`overflow-hidden bg-royal text-white transition-all duration-500 ${
          scrolled || open ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="container-x hidden items-center justify-between gap-6 py-2.5 text-[11px] font-medium tracking-wide text-white/80 sm:flex">
          <div className="flex min-w-0 items-center gap-5">
            <span className="flex min-w-0 items-center gap-1.5">
              <MapPin size={12} className="shrink-0 text-academic-200" />
              <span className="truncate">{SCHOOL.address}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Clock size={12} className="text-academic-200" />
              Mon – Sat · 7:40 AM – 4:00 PM
            </span>
            <a
              href={`tel:${PHONE.tel}`}
              className="flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Phone size={12} className="text-academic-200" />
              {PHONE.display}
            </a>
          </div>
        </div>
      </div>

      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? 'border-royal/10 bg-white/90 shadow-[0_10px_40px_-24px_rgba(26,17,122,0.35)] backdrop-blur-xl'
            : 'border-white/50 bg-white/80 backdrop-blur-lg'
        }`}
      >
        <div className="container-x flex h-[74px] items-center justify-between gap-4 lg:h-[84px]">
          <Logo onClick={() => setOpen(false)} />

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={`absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-academic transition-transform duration-300 ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admissions/apply"
              className="btn-primary !px-4 !py-2.5 !text-[11.5px] sm:hidden"
            >
              Apply
            </Link>
            <Link
              to="/admissions/apply"
              className="btn-primary hidden !px-5 !py-2.5 !text-[12px] sm:inline-flex"
            >
              Apply for Admission
              <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-royal/15 text-royal transition-colors hover:bg-royal hover:text-white xl:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div
        className={`fixed inset-x-0 bottom-0 top-[74px] z-40 overflow-y-auto bg-white transition-all duration-300 lg:top-[84px] xl:hidden ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <div className="container-x flex min-h-full flex-col pb-10 pt-6">
          <nav className="flex flex-col divide-y divide-softgrey/80" aria-label="Mobile navigation">
            {NAV_LINKS.map((link, i) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between py-4 text-lg font-semibold transition-colors ${
                    isActive ? 'text-academic' : 'text-royal-900'
                  }`
                }
                style={{ transitionDelay: `${i * 20}ms` }}
              >
                {link.label}
                <ArrowUpRight size={18} className="text-academic/60" />
              </NavLink>
            ))}
          </nav>

          <Link
            to="/admissions/apply"
            onClick={() => setOpen(false)}
            className="btn-primary mt-7 w-full"
          >
            Apply for Admission
            <ArrowUpRight size={16} />
          </Link>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <a href={`tel:${PHONE.tel}`} className="btn-outline w-full !px-3">
              <Phone size={15} />
              Call Us
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full !px-3"
            >
              <MessageCircle size={15} />
              WhatsApp
            </a>
          </div>

          <div className="mt-auto pt-10 text-center text-[11px] leading-relaxed text-ink/45">
            {SCHOOL.address}
          </div>
        </div>
      </div>
    </header>
  )
}
