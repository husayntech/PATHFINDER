import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Clock, MapPin, Menu, MessageCircle, Phone, ShieldCheck, UserRound, Users, X } from 'lucide-react'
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
      isActive ? 'text-white' : 'text-white/60 hover:text-white'
    }`

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`border-b border-white/10 transition-all duration-300 ${
          scrolled
            ? 'bg-royal/95 shadow-[0_18px_40px_-24px_rgba(14,9,66,0.8)] backdrop-blur-xl'
            : 'bg-royal/90 backdrop-blur-lg'
        }`}
      >
        <div className="container-x flex h-[74px] items-center justify-between gap-4 lg:h-[84px]">
          <Logo light onClick={() => setOpen(false)} />

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={`absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-academic-300 transition-transform duration-300 ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="group relative hidden lg:block">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2.5 text-[11.5px] font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                aria-haspopup="true"
              >
                <UserRound size={14} /> Portals <ChevronDown size={13} />
              </button>
              <div className="invisible absolute right-0 top-full w-52 translate-y-1 rounded-2xl border border-white/10 bg-royal-900/98 p-1.5 opacity-0 shadow-premium backdrop-blur-xl transition-all duration-150 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <Link to="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11.5px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">
                  <ShieldCheck size={14} className="text-academic-200" /> Admin Portal
                </Link>
                <Link to="/staff" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11.5px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">
                  <Users size={14} className="text-academic-200" /> Staff Portal
                </Link>
                <Link to="/portal" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11.5px] font-semibold text-white/75 hover:bg-white/10 hover:text-white">
                  <UserRound size={14} className="text-academic-200" /> Student Portal
                </Link>
              </div>
            </div>
            <Link
              to="/apply"
              className="btn-white !px-4 !py-2.5 !text-[11.5px] sm:hidden"
            >
              Apply
            </Link>
            <Link
              to="/apply"
              className="btn-white hidden !px-5 !py-2.5 !text-[12px] sm:inline-flex"
            >
              Apply for Admission
              <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10 hover:text-white xl:hidden"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Utility bar — scrolling address, hours and phone, kept below the main navigation */}
      <div
        className={`overflow-hidden border-b border-white/10 bg-royal-800 text-white transition-all duration-500 ${
          scrolled || open ? 'max-h-0 opacity-0' : 'max-h-14 opacity-100'
        }`}
      >
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap py-2.5 text-[11px] font-medium tracking-wide text-white/75">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-10" aria-hidden={copy === 1}>
              {[0, 1].map((i) => (
                <span key={i} className="flex items-center gap-10">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={12} className="shrink-0 text-academic-200" />
                    {SCHOOL.address}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} className="text-academic-200" />
                    Mon – Sat · 7:40 AM – 4:00 PM
                  </span>
                  <a
                    href={`tel:${PHONE.tel}`}
                    className="flex items-center gap-1.5 transition-colors hover:text-white"
                    tabIndex={copy === 1 ? -1 : 0}
                  >
                    <Phone size={12} className="text-academic-200" />
                    {PHONE.display}
                  </a>
                  <span className="text-academic-300">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile navigation */}
      <div
        className={`fixed inset-x-0 bottom-0 top-[74px] z-40 overflow-y-auto bg-royal-900 transition-all duration-300 lg:top-[84px] xl:hidden ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <div className="container-x flex min-h-full flex-col pb-10 pt-6">
          <nav className="flex flex-col divide-y divide-white/10" aria-label="Mobile navigation">
            {NAV_LINKS.map((link, i) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between py-4 text-lg font-semibold transition-colors ${
                    isActive ? 'text-academic-200' : 'text-white'
                  }`
                }
                style={{ transitionDelay: `${i * 20}ms` }}
              >
                {link.label}
                <ArrowUpRight size={18} className="text-academic-200/60" />
              </NavLink>
            ))}
          </nav>

          <Link
            to="/apply"
            onClick={() => setOpen(false)}
            className="btn-primary mt-7 w-full"
          >
            Apply for Admission
            <ArrowUpRight size={16} />
          </Link>

          <Link
            to="/portal"
            onClick={() => setOpen(false)}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-3 text-[12.5px] font-semibold text-white/75"
          >
            <UserRound size={15} /> Student Portal
          </Link>

          <Link
            to="/staff"
            onClick={() => setOpen(false)}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-3 text-[12.5px] font-semibold text-white/75"
          >
            <ShieldCheck size={15} /> Staff Portal
          </Link>

          <Link
            to="/admin"
            onClick={() => setOpen(false)}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-3 text-[12.5px] font-semibold text-white/75"
          >
            <ShieldCheck size={15} /> Admin Portal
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

          <div className="mt-auto pt-10 text-center text-[11px] leading-relaxed text-slate-400">
            {SCHOOL.address}
          </div>
        </div>
      </div>
    </header>
  )
}
