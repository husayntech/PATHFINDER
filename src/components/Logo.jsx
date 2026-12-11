import { Link } from 'react-router-dom'
import Crest from './Crest'

export default function Logo({ light = false, compact = false, onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group flex shrink-0 items-center gap-3"
      aria-label="Pathfinders Islamic Model Schools — home"
    >
      <Crest className={compact ? 'h-11 w-11' : 'h-12 w-12 sm:h-14 sm:w-14'} />
      <span className="flex flex-col leading-none">
        <span
          className="font-display text-[17px] font-semibold tracking-tight text-white sm:text-[19px]"
        >
          Pathfinders
        </span>
        <span
          className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-academic-200 sm:text-[10px] sm:tracking-[0.24em]"
        >
          Islamic College
        </span>
        <span
          className={`mt-1.5 hidden text-[9px] font-medium tracking-[0.08em] sm:block ${
            light ? 'text-white/55' : 'text-slate-400'
          }`}
        >
          Ilorin, Kwara State
        </span>
      </span>
    </Link>
  )
}
