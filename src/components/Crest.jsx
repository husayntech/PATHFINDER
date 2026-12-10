export default function Crest({ className = 'h-12 w-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Pathfinders Islamic College crest"
    >
      <defs>
        <linearGradient id="crest-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A1E9E" />
          <stop offset="100%" stopColor="#2373AC" />
        </linearGradient>
      </defs>
      <path
        d="M32 3 58 13v20c0 14-10.5 22.8-26 28C16.5 55.8 6 47 6 33V13L32 3Z"
        fill="url(#crest-fill)"
      />
      <path
        d="M32 7.5 53.5 16v17c0 11.8-8.7 19.5-21.5 24C19.2 52.5 10.5 44.8 10.5 33V16L32 7.5Z"
        fill="none"
        stroke="#8DB6D6"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      <path
        d="M21 39V27.5L32 33l11-5.5V39"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 33v11" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="32" cy="19.5" r="2" fill="#9CC3E2" />
    </svg>
  )
}
