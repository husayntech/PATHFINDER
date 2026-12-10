import { Link } from 'react-router-dom'
import Crest from './Crest'

export default function Logo({ light = false, compact = false, onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group flex shrink-0 items-center gap-3"
      aria-label="Pathfinders Islamic College — home"
    >
      <Crest className={compact ? 'h-10 w-10' : 'h-11 w-11 sm:h-12 sm:w-12'} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[17px] font-semibold tracking-tight sm:text-[19px] ${
            light ? 'text-white' : 'text-royal-900'
          }`}
        >
          Pathfinders
        </span>
        <span
          className={`mt-1 text-[9px] font-bold uppercase tracking-[0.2em] sm:text-[10px] sm:tracking-[0.24em] ${
            light ? 'text-academic-200' : 'text-academic'
          }`}
        >
          Islamic College
        </span>
        <span
          className={`mt-1.5 hidden text-[9px] font-medium tracking-[0.08em] sm:block ${
            light ? 'text-white/55' : 'text-ink/45'
          }`}
        >
          Ilorin, Kwara State
        </span>
      </span>
    </Link>
  )
}
