import { Link } from 'react-router-dom'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { whatsappLink } from '../data/site'

export default function CTABand({
  eyebrow = 'Join Pathfinders',
  title = 'Ready to give your child a strong foundation?',
  text = 'Admission applications are open for JSS 1–2 and SSS 1–2. Begin the process online, or speak with our admissions team directly.',
}) {
  return (
    <section className="bg-porcelain pb-20 sm:pb-24">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[32px] bg-royal px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute inset-0 pattern-arch opacity-80" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-academic/30 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="eyebrow-light">{eyebrow}</span>
              <h2 className="mt-4 text-balance text-3xl leading-[1.14] text-white sm:text-[2.4rem]">
                {title}
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-white/65">{text}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link to="/admissions/apply" className="btn-white">
                Apply for Admission
                <ArrowUpRight size={16} />
              </Link>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-light"
              >
                <MessageCircle size={16} />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
