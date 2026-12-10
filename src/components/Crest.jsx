export default function Crest({ className = 'h-12 w-12' }) {
  return (
    <img
      src="/images/school-logo.png"
      alt="Pathfinders Islamic College crest"
      width="269"
      height="264"
      className={`shrink-0 object-contain ${className}`}
    />
  )
}
