export type DoodleKind =
  | number
  | 'star' | 'apple' | 'groups' | 'add' | 'count'

type Props = {
  kind: DoodleKind
  size?: number
  className?: string
}

/** Simple stroke-only animal/cartoon drawings. No emojis, no images. */
export function Doodle({ kind, size = 44, className }: Props) {
  const svg = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  }

  if (kind === 1) return (
    <svg {...svg}>
      <path d="M16 29 L13 10 L27 20 M48 29 L51 10 L37 20" />
      <path d="M14 31 C14 19 22 12 32 12 C42 12 50 19 50 31 C50 44 42 53 32 53 C22 53 14 44 14 31 Z" />
      <circle cx="25" cy="30" r="2.4" /><circle cx="39" cy="30" r="2.4" />
      <path d="M29 38 L32 41 L35 38 M32 41 L32 44" />
      <path d="M18 37 L9 35 M18 41 L10 43 M46 37 L55 35 M46 41 L54 43" />
    </svg>
  )

  if (kind === 2) return (
    <svg {...svg}>
      <path d="M24 23 C19 13 20 4 25 6 C30 8 31 16 30 23" />
      <path d="M40 23 C45 13 44 4 39 6 C34 8 33 16 34 23" />
      <path d="M18 29 C18 19 25 14 32 14 C39 14 46 19 46 29 C46 43 39 53 32 53 C25 53 18 43 18 29 Z" />
      <circle cx="26" cy="31" r="2.2" /><circle cx="38" cy="31" r="2.2" />
      <path d="M30 38 L32 40 L34 38 M32 40 L32 43" />
      <path d="M22 39 L13 38 M22 43 L14 45 M42 39 L51 38 M42 43 L50 45" />
    </svg>
  )

  if (kind === 3) return (
    <svg {...svg}>
      <circle cx="29" cy="27" r="15" />
      <path d="M44 24 L57 28 L44 32 Z" />
      <circle cx="25" cy="25" r="2.2" />
      <path d="M20 41 C16 48 22 54 32 54 C42 54 48 48 44 41" />
      <path d="M22 52 L18 58 M28 54 L26 60 M38 54 L40 60 M44 52 L48 58" />
      <path d="M18 42 C12 41 11 35 15 32" />
      <path d="M27 12 C29 8 33 8 35 12" />
    </svg>
  )

  if (kind === 4) return (
    <svg {...svg}>
      <circle cx="18" cy="20" r="7" /><circle cx="46" cy="20" r="7" />
      <circle cx="32" cy="35" r="20" />
      <circle cx="25" cy="32" r="2.3" /><circle cx="39" cy="32" r="2.3" />
      <ellipse cx="32" cy="42" rx="7" ry="5" />
      <path d="M29 40 L29 43 M35 40 L35 43 M32 43 L32 46 M28 47 Q32 50 36 47" />
    </svg>
  )

  if (kind === 5) return (
    <svg {...svg}>
      <path d="M14 33 C14 23 22 18 32 18 C42 18 50 23 50 33 C50 42 42 47 32 47 C22 47 14 42 14 33 Z" />
      <path d="M18 23 C13 19 8 20 8 14 C8 10 14 10 16 15" />
      <path d="M46 23 C51 19 56 20 56 14 C56 10 50 10 48 15" />
      <path d="M27 18 L24 10 M37 18 L40 10" />
      <circle cx="24" cy="9" r="2.2" /><circle cx="40" cy="9" r="2.2" />
      <path d="M18 44 L11 49 M24 47 L19 55 M40 47 L45 55 M46 44 L53 49" />
      <path d="M27 37 Q32 41 37 37" />
    </svg>
  )

  if (kind === 6) return (
    <svg {...svg}>
      <path d="M18 21 L14 10 L26 16 M46 21 L50 10 L38 16" />
      <path d="M16 30 C16 19 23 14 32 14 C41 14 48 19 48 30 C48 44 41 53 32 53 C23 53 16 44 16 30 Z" />
      <circle cx="25" cy="30" r="7" /><circle cx="39" cy="30" r="7" />
      <circle cx="25" cy="30" r="2.2" /><circle cx="39" cy="30" r="2.2" />
      <path d="M32 36 L28 41 L36 41 Z" />
      <path d="M20 43 C23 49 27 51 32 51 C37 51 41 49 44 43" />
    </svg>
  )

  if (kind === 7) return (
    <svg {...svg}>
      <circle cx="18" cy="22" r="8" /><circle cx="46" cy="22" r="8" />
      <path d="M16 29 C16 19 23 14 32 14 C41 14 48 19 48 30 C48 44 41 53 32 53 C23 53 16 44 16 30 Z" />
      <circle cx="26" cy="31" r="2.2" /><circle cx="38" cy="31" r="2.2" />
      <path d="M29 38 L32 36 L35 38" />
      <path d="M28 40 L9 39 M28 44 L10 47 M36 40 L55 39 M36 44 L54 47" />
      <path d="M48 50 C58 51 59 36 52 34" />
    </svg>
  )

  if (kind === 8) return (
    <svg {...svg}>
      <circle cx="22" cy="22" r="7" /><circle cx="42" cy="22" r="7" />
      <circle cx="22" cy="22" r="2.2" /><circle cx="42" cy="22" r="2.2" />
      <path d="M14 30 C14 44 22 52 32 52 C42 52 50 44 50 30" />
      <path d="M24 38 Q32 45 40 38" />
      <path d="M18 50 L12 58 M28 52 L26 60 M36 52 L38 60 M46 50 L52 58" />
      <path d="M20 30 C24 33 40 33 44 30" />
    </svg>
  )

  if (kind === 9) return (
    <svg {...svg}>
      <path d="M16 34 C16 20 24 14 34 14 C44 14 52 22 50 36" />
      <path d="M16 34 C20 47 42 49 50 36" />
      <path d="M26 16 L24 33 M38 17 L40 33 M24 33 L40 33" />
      <circle cx="54" cy="28" r="5" />
      <circle cx="56" cy="27" r="1.6" />
      <path d="M20 45 L14 53 M30 47 L28 57 M42 46 L46 56 M13 36 L6 40" />
    </svg>
  )

  if (kind === 10) return (
    <svg {...svg}>
      <path d="M12 32 C22 18 42 18 50 32 C42 46 22 46 12 32 Z" />
      <path d="M50 32 L60 22 L60 42 Z" />
      <circle cx="22" cy="29" r="2.2" />
      <path d="M32 24 C36 28 36 36 32 40" />
      <path d="M22 20 C20 14 24 11 28 14" />
      <circle cx="9" cy="20" r="2" /><circle cx="5" cy="14" r="1.4" />
    </svg>
  )

  if (kind === 'star') return (
    <svg {...svg}>
      <path d="M32 7 L39 24 L57 25 L43 36 L47 54 L32 44 L17 54 L21 36 L7 25 L25 24 Z" />
    </svg>
  )

  if (kind === 'apple') return (
    <svg {...svg}>
      <path d="M32 22 C18 14 14 30 14 38 C14 50 23 55 32 55 C41 55 50 50 50 38 C50 30 46 14 32 22 Z" />
      <path d="M32 22 C32 13 36 9 42 8" />
    </svg>
  )

  if (kind === 'groups') return (
    <svg {...svg}>
      <circle cx="18" cy="22" r="6" /><circle cx="39" cy="22" r="6" /><circle cx="28" cy="44" r="6" />
      <path d="M24 22 L33 22 M21 28 L25 38 M36 28 L31 38" />
    </svg>
  )

  if (kind === 'add') return (
    <svg {...svg}>
      <circle cx="32" cy="32" r="23" />
      <path d="M20 32 H44 M32 20 V44" />
    </svg>
  )

  return (
    <svg {...svg}>
      <path d="M12 48 L25 33 L33 41 L52 18" />
      <path d="M43 18 H52 V27" />
      <circle cx="15" cy="16" r="3" /><circle cx="25" cy="12" r="2" />
    </svg>
  )
}
