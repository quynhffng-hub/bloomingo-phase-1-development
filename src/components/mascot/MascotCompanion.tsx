import { useState } from 'react'
import { Hand } from 'lucide-react'
import { greetingLines, nextReaction, tieuAi, type MascotMood } from '@/data/mascot/tieuAi'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { TieuAi } from './TieuAi'

interface MascotCompanionProps {
  size?: 'md' | 'lg'
  initialMessage?: string
  className?: string
}

/**
 * Tiểu Ái with a speech bubble and a "pet" button.
 * Interaction is cosmetic only: it changes Tiểu Ái's mood and message, and awards nothing.
 */
export function MascotCompanion({ size = 'md', initialMessage = greetingLines[0], className }: MascotCompanionProps) {
  const [taps, setTaps] = useState(0)
  const reaction = taps === 0 ? null : nextReaction(taps - 1)
  const mood: MascotMood = reaction?.mood ?? 'happy'
  const message = reaction?.message ?? initialMessage

  return (
    <div className={cn('flex flex-col items-center text-center', className)}>
      <div
        className={cn(
          'relative mb-3 max-w-xs rounded-2xl bg-surface px-4 py-3 text-[15px] font-medium leading-snug text-ink shadow-soft ring-1 ring-blossom-200',
          'after:absolute after:-bottom-2 after:left-1/2 after:size-4 after:-translate-x-1/2 after:rotate-45 after:bg-surface after:ring-0',
        )}
      >
        <p aria-live="polite" key={taps} className="animate-fade-up">
          {message}
        </p>
      </div>
      <div key={`m-${taps}`} className={cn(taps > 0 && 'animate-pop')}>
        <TieuAi mood={mood} className={size === 'lg' ? 'size-52 sm:size-64' : 'size-36 sm:size-40'} />
      </div>
      <Button variant="soft" size="sm" className="mt-3" onClick={() => setTaps((n) => n + 1)}>
        <Hand className="size-4" aria-hidden="true" />
        Vuốt ve {tieuAi.name}
      </Button>
    </div>
  )
}
