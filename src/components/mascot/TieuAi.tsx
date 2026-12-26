import type { MascotMood } from '@/data/mascot/tieuAi'
import { cn } from '@/utils/cn'

interface TieuAiProps {
  mood?: MascotMood
  /** Gentle floating motion. Disabled automatically for reduced-motion users via global CSS. */
  animated?: boolean
  className?: string
  /** Accessible label; pass `null` when the mascot is purely decorative. */
  label?: string | null
}

const INK = '#34313A'
const PETAL = '#F6C1D6'
const PETAL_EDGE = '#E89AB8'
const FUR = '#FFF6F9'
const FUR_EDGE = '#EBA9C3'

function Eyes({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      return (
        <g stroke={INK} strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M70 95 Q78 85 86 95" />
          <path d="M114 95 Q122 85 130 95" />
        </g>
      )
    case 'sleepy':
      return (
        <g stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M70 92 Q78 99 86 92" />
          <path d="M114 92 Q122 99 130 92" />
        </g>
      )
    case 'love':
      return (
        <g fill="#C2588A">
          <path d="M78 101 C66 92 68 82 74 82 C77 82 78 85 78 86 C78 85 79 82 82 82 C88 82 90 92 78 101 Z" />
          <path d="M122 101 C110 92 112 82 118 82 C121 82 122 85 122 86 C122 85 123 82 126 82 C132 82 134 92 122 101 Z" />
        </g>
      )
    case 'happy':
    default:
      return (
        <g>
          <ellipse cx="78" cy="92" rx="7" ry="8.5" fill={INK} />
          <ellipse cx="122" cy="92" rx="7" ry="8.5" fill={INK} />
          <circle cx="75.5" cy="88.5" r="2.6" fill="#fff" />
          <circle cx="119.5" cy="88.5" r="2.6" fill="#fff" />
          <circle cx="80.5" cy="95.5" r="1.2" fill="#fff" />
          <circle cx="124.5" cy="95.5" r="1.2" fill="#fff" />
        </g>
      )
  }
}

function Mouth({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return <path d="M91 109 Q100 124 109 109 Z" fill="#C2588A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
  }
  if (mood === 'sleepy') {
    return <ellipse cx="100" cy="113" rx="3.5" ry="3" fill="none" stroke={INK} strokeWidth="2.5" />
  }
  return (
    <path
      d="M92 109 Q96 115 100 110 Q104 115 108 109"
      fill="none"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

/**
 * Tiểu Ái — an original flower-cat mascot drawn in SVG (no external assets).
 * A cat-like face nestled in blossom petals, with a sprout leaf and a flower-tipped tail.
 */
export function TieuAi({ mood = 'happy', animated = true, className, label = 'Tiểu Ái, linh vật mèo hoa của Bloomingo' }: TieuAiProps) {
  const a11y = label === null ? { 'aria-hidden': true as const } : { role: 'img' as const, 'aria-label': label }
  return (
    <div className={cn('relative', animated && 'animate-float', className)}>
      <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" {...a11y} focusable="false">
        {/* Tail with a little blossom tip */}
        <path d="M134 172 C160 172 168 150 158 136" fill="none" stroke={FUR_EDGE} strokeWidth="9" strokeLinecap="round" />
        <path d="M134 172 C160 172 168 150 158 136" fill="none" stroke={FUR} strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(158 132)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} rx="4.5" ry="7" cy="-6" fill={PETAL} stroke={PETAL_EDGE} strokeWidth="1" transform={`rotate(${angle})`} />
          ))}
          <circle r="3.5" fill="#FFD98A" />
        </g>

        {/* Body + paws */}
        <ellipse cx="100" cy="166" rx="40" ry="27" fill={FUR} stroke={FUR_EDGE} strokeWidth="3" />
        <ellipse cx="100" cy="170" rx="20" ry="14" fill="#FDE8F0" />
        <ellipse cx="82" cy="188" rx="11" ry="8" fill={FUR} stroke={FUR_EDGE} strokeWidth="3" />
        <ellipse cx="118" cy="188" rx="11" ry="8" fill={FUR} stroke={FUR_EDGE} strokeWidth="3" />

        {/* Blossom petals framing the head */}
        <g transform="translate(100 95)">
          {[36, 108, 180, 252, 324].map((angle) => (
            <ellipse key={angle} rx="25" ry="35" cy="-50" fill={PETAL} stroke={PETAL_EDGE} strokeWidth="2.5" transform={`rotate(${angle})`} />
          ))}
        </g>

        {/* Ears */}
        <g stroke={FUR_EDGE} strokeWidth="3" strokeLinejoin="round">
          <path d="M55 70 L49 32 Q48 26 54 28 L84 45 Z" fill={FUR} />
          <path d="M145 70 L151 32 Q152 26 146 28 L116 45 Z" fill={FUR} />
        </g>
        <path d="M60 60 L56 39 L75 50 Z" fill="#F8CFE0" />
        <path d="M140 60 L144 39 L125 50 Z" fill="#F8CFE0" />

        {/* Head */}
        <circle cx="100" cy="96" r="56" fill={FUR} stroke={FUR_EDGE} strokeWidth="3" />

        {/* Sprout leaf */}
        <path d="M100 42 C100 36 101 32 103 29" fill="none" stroke="#4D9B78" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M103 30 C104 19 113 13 124 14 C123 25 114 32 103 30 Z" fill="#A9DCCB" stroke="#4D9B78" strokeWidth="2" />

        {/* Cheeks */}
        <ellipse cx="66" cy="108" rx="10" ry="6.5" fill="#F6B3CB" opacity="0.75" />
        <ellipse cx="134" cy="108" rx="10" ry="6.5" fill="#F6B3CB" opacity="0.75" />

        {/* Whiskers */}
        <g stroke="#D8A3B8" strokeWidth="2" strokeLinecap="round">
          <path d="M50 100 L36 97" />
          <path d="M50 106 L36 108" />
          <path d="M150 100 L164 97" />
          <path d="M150 106 L164 108" />
        </g>

        {/* Nose */}
        <path d="M96 103 Q100 100 104 103 Q100 108 96 103 Z" fill="#E89AB8" />

        <Eyes mood={mood} />
        <Mouth mood={mood} />
      </svg>
    </div>
  )
}
