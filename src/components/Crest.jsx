export default function Crest({ className = 'h-12 w-12' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-[4%] ring-1 ring-black/10 ${className}`}
    >
      <img
        src="/images/school-logo.png"
        alt="Pathfinders Islamic College crest"
        width="269"
        height="264"
        className="h-full w-full object-contain"
      />
    </span>
  )
}
