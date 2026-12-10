export default function SectionHeading({
  eyebrow,
  title,
  text,
  align = 'left',
  light = false,
  className = '',
  titleClassName = '',
}) {
  const alignment =
    align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'

  return (
    <div className={`flex max-w-2xl flex-col ${alignment} ${className}`}>
      {eyebrow && (
        <span className={light ? 'eyebrow-light' : 'eyebrow'}>{eyebrow}</span>
      )}
      <h2
        className={`mt-5 text-balance text-3xl leading-[1.12] sm:text-4xl lg:text-[2.75rem] ${
          light ? 'text-white' : ''
        } ${titleClassName}`}
      >
        {title}
      </h2>
      {text && (
        <p
          className={`mt-5 max-w-xl text-[15px] leading-relaxed sm:text-base ${
            light ? 'text-white/70' : 'text-slate-300'
          }`}
        >
          {text}
        </p>
      )}
    </div>
  )
}
