import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddings = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' }

export function Card({ as: Tag = 'div', padding = 'md', className, ...props }: CardProps) {
  return <Tag className={cn('rounded-3xl bg-surface shadow-soft ring-1 ring-line/70', paddings[padding], className)} {...props} />
}
