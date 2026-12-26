import { cn } from '@/utils/cn'

function clamp(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

interface ProgressBarProps {
  value: number
  label: string
  className?: string
  barClassName?: string
}

export function ProgressBar({ value, label, className, barClassName }: ProgressBarProps) {
  const pct = clamp(value)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn('h-3 w-full overflow-hidden rounded-full bg-cream-200', className)}
    >
      <div className={cn('h-full rounded-full bg-blossom-400 transition-[width] duration-500', barClassName)} style={{ width: `${pct}%` }} />
    </div>
  )
}

interface ProgressRingProps {
  value: number
  label: string
  size?: number
  children?: React.ReactNode
}

export function ProgressRing({ value, label, size = 132, children }: ProgressRingProps) {
  const pct = clamp(value)
  const stroke = 12
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-cream-200)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#bloom-ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
        <defs>
          <linearGradient id="bloom-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E89AB8" />
            <stop offset="100%" stopColor="#AFA4E8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}
