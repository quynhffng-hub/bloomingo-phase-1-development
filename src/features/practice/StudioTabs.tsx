import { useId, type KeyboardEvent, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { cn } from '@/utils/cn'

export interface StudioTab {
  id: string
  label: string
  icon: LucideIcon
}

/** Accessible tab bar shared by the module studios. The active tab lives in `?tab=` so it can be linked. */
export function StudioTabs({ tabs, label, children }: { tabs: StudioTab[]; label: string; children: (tab: string) => ReactNode }) {
  const [params, setParams] = useSearchParams()
  const first = tabs[0]?.id ?? ''
  const tab = tabs.find((t) => t.id === params.get('tab'))?.id ?? first
  const baseId = useId()
  const select = (id: string) => setParams(id === first ? {} : { tab: id }, { replace: true })
  const onKeyDown = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab)
    const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1
    if (next < 0) return
    e.preventDefault()
    const id = tabs[next]!.id
    select(id)
    document.getElementById(`${baseId}-${id}`)?.focus()
  }
  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map(({ id, label: text, icon: Icon }) => (
          <button
            key={id}
            id={`${baseId}-${id}`}
            role="tab"
            type="button"
            aria-selected={tab === id}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => select(id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
              tab === id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink hover:ring-blossom-300',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {text}
          </button>
        ))}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${tab}`} className="animate-fade-up">
        {children(tab)}
      </div>
    </>
  )
}
