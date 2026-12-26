import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Honest, inline explanation for features that are planned but not built yet. */
export function Notice({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-2xl bg-lilac-100 p-4 text-sm leading-relaxed text-ink ring-1 ring-lilac-200', className)}>
      <Info className="mt-0.5 size-5 shrink-0 text-lilac-700" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold text-lilac-700">{title}</p>}
        <div className="text-ink">{children}</div>
      </div>
    </div>
  )
}
