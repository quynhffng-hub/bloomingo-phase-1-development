import { CircleCheck, Clock, Eye } from 'lucide-react'
import type { FeatureStatus } from '@/types/common'
import { cn } from '@/utils/cn'

const config: Record<FeatureStatus, { label: string; className: string; Icon: typeof Clock }> = {
  available: { label: 'Đã có', className: 'bg-mint-100 text-mint-700 ring-mint-200', Icon: CircleCheck },
  preview: { label: 'Xem trước', className: 'bg-sky-100 text-sky-700 ring-sky-200', Icon: Eye },
  'coming-soon': { label: 'Sắp ra mắt', className: 'bg-butter-100 text-butter-700 ring-butter-200', Icon: Clock },
}

/** Status pill with icon + text so meaning never depends on color alone. */
export function StatusBadge({ status, className }: { status: FeatureStatus; className?: string }) {
  const { label, className: tone, Icon } = config[status]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1', tone, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}

/** Generic small tag for neutral metadata. */
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-1 text-xs font-medium text-ink-muted', className)}>
      {children}
    </span>
  )
}
