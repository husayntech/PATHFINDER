export default function Crest({ className = 'h-12 w-12' }) {
  return (
    <img
      src="/images/school-logo.svg"
      alt="Pathfinders Islamic College crest"
      width="200"
      height="200"
      className={`shrink-0 rounded-full bg-white object-contain ring-1 ring-black/10 ${className}`}
    />
  )
}
