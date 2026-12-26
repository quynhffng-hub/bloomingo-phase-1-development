import type { Accent } from '@/types/common'

/**
 * Static class maps so Tailwind can detect every class at build time.
 * `soft` = tinted surface, `icon` = icon chip, `text` = accessible text on light surfaces.
 */
export const accentClasses: Record<Accent, { soft: string; icon: string; text: string; ring: string; bar: string }> = {
  blossom: {
    soft: 'bg-blossom-100',
    icon: 'bg-blossom-200 text-blossom-700',
    text: 'text-blossom-700',
    ring: 'ring-blossom-200',
    bar: 'bg-blossom-400',
  },
  mint: {
    soft: 'bg-mint-100',
    icon: 'bg-mint-200 text-mint-700',
    text: 'text-mint-700',
    ring: 'ring-mint-200',
    bar: 'bg-mint-600',
  },
  lilac: {
    soft: 'bg-lilac-100',
    icon: 'bg-lilac-200 text-lilac-700',
    text: 'text-lilac-700',
    ring: 'ring-lilac-200',
    bar: 'bg-lilac-300',
  },
  sky: {
    soft: 'bg-sky-100',
    icon: 'bg-sky-200 text-sky-700',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
    bar: 'bg-sky-300',
  },
  butter: {
    soft: 'bg-butter-100',
    icon: 'bg-butter-200 text-butter-700',
    text: 'text-butter-700',
    ring: 'ring-butter-200',
    bar: 'bg-butter-300',
  },
}
