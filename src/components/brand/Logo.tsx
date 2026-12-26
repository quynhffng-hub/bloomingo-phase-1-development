import { cn } from '@/utils/cn'

interface BlossomMarkProps {
  className?: string
}

/** The Bloomingo blossom mark: five soft petals around a butter-yellow heart. */
export function BlossomMark({ className }: BlossomMarkProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <g transform="translate(32 32)">
        <g fill="#F0B4CC" stroke="#E89AB8" strokeWidth="1.5">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} rx="10" ry="15" cy="-14" transform={`rotate(${angle})`} />
          ))}
        </g>
        <circle r="10.5" fill="#FFD98A" />
        <circle r="4.5" fill="#E89AB8" />
      </g>
    </svg>
  )
}

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  className?: string
}

const sizes = {
  sm: { mark: 'size-8', text: 'text-xl', tagline: 'text-[10px]' },
  md: { mark: 'size-10', text: 'text-2xl', tagline: 'text-[11px]' },
  lg: { mark: 'size-14', text: 'text-4xl', tagline: 'text-xs' },
}

/** Bloomingo wordmark. "Bloom" in blossom, "ingo" in lilac — one name, two tones. */
export function Logo({ size = 'md', showTagline = false, className }: LogoProps) {
  const s = sizes[size]
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <BlossomMark className={cn(s.mark, 'shrink-0 drop-shadow-sm')} />
      <span className="flex flex-col leading-none">
        <span className={cn('font-display font-black tracking-tight', s.text)}>
          <span className="text-blossom-600">Bloom</span>
          <span className="text-lilac-600">ingo</span>
        </span>
        {showTagline && (
          <span className={cn('mt-1 font-semibold tracking-wide text-ink-muted', s.tagline)}>
            Learn Chinese, Bloom Every Day
          </span>
        )}
      </span>
    </span>
  )
}
