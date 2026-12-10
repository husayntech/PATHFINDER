export default function Crest({ className = 'h-12 w-12', glow = false }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-[9%] ring-1 ring-academic-200/60 ${glow ? 'crest-glow' : ''} ${className}`}
      role="img"
      aria-label="Pathfinders Islamic College crest"
    >
      <img
        src="/images/school-logo.png"
        alt=""
        width="269"
        height="264"
        className="h-full w-full object-contain"
      />
    </span>
  )
}
