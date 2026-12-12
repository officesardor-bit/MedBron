import { useId } from 'react'

export function MedBronIcon({ className = 'w-9 h-9' }) {
  const uid = useId().replace(/:/g, '')
  const bgId = `medbron-bg-${uid}`
  const checkId = `medbron-check-${uid}`

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="6"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1687F2" />
          <stop offset="100%" stopColor="#0970D8" />
        </linearGradient>
        <linearGradient
          id={checkId}
          x1="21"
          y1="42"
          x2="55"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#F0F9FF" />
        </linearGradient>
      </defs>

      {/* Ko'k yumaloq kvadrat */}
      <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${bgId})`} />

      {/* Oq tibbiy krest */}
      <rect x="24" y="12" width="16" height="40" rx="4" fill="#FFFFFF" />
      <rect x="12" y="24" width="40" height="16" rx="4" fill="#FFFFFF" />

      {/* Ko'k-havorang tasdiq belgisi (checkmark) */}
      <path
        d="M20.5 34.5C19.3 33.3 21.0 30.8 22.8 31.8C25.6 33.4 28.2 36.2 30.2 38.6C36.8 29.8 45.8 23.0 56.5 20.8C48.0 24.6 39.2 32.8 32.8 43.2C31.6 45.2 29.2 45.3 27.6 43.6Z"
        fill={`url(#${checkId})`}
        stroke="#0A70D6"
        strokeWidth="2.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Kichik AI yulduzchalari */}
      <path
        d="M41 13.5Q41.8 18.7 47 19.5Q41.8 20.3 41 25.5Q40.2 20.3 35 19.5Q40.2 18.7 41 13.5Z"
        fill="#22D3EE"
        stroke="#0D79E3"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M48.5 10.6Q49.0 13.5 51.9 14.0Q49.0 14.5 48.5 17.4Q48.0 14.5 45.1 14.0Q48.0 13.5 48.5 10.6Z"
        fill="#38BDF8"
      />
    </svg>
  )
}

export default function MedBronLogo({
  variant = 'light', // 'light' | 'dark'
  size = 'md', // 'sm' | 'md'
}) {
  const isDark = variant === 'dark'
  const medColor = isDark ? '#ffffff' : '#0f172a'
  const bronColor = isDark ? '#38bdf8' : '#0284c7'

  const iconClass = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
  const textClass =
    size === 'sm'
      ? 'text-[17px] font-extrabold tracking-tight leading-none'
      : 'text-[19px] sm:text-[20px] font-extrabold tracking-tight leading-none'

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 select-none">
      <MedBronIcon className={`${iconClass} shrink-0 drop-shadow-xs`} />
      <span className={textClass}>
        <span style={{ color: medColor }}>Med</span>
        <span style={{ color: bronColor }}>Bron</span>
      </span>
    </span>
  )
}
