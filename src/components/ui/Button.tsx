import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '@/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-150 select-none ' +
  'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-blossom-600 text-white shadow-soft hover:bg-blossom-700 active:scale-[0.98] disabled:bg-blossom-200 disabled:text-blossom-700/70 disabled:shadow-none',
  secondary:
    'bg-surface text-ink ring-1 ring-line hover:ring-blossom-300 hover:bg-blossom-50 active:scale-[0.98] disabled:text-ink-muted disabled:hover:bg-surface disabled:hover:ring-line',
  soft: 'bg-blossom-100 text-blossom-700 hover:bg-blossom-200 active:scale-[0.98] disabled:bg-cream-200 disabled:text-ink-muted',
  ghost: 'text-ink-muted hover:bg-blossom-50 hover:text-ink disabled:hover:bg-transparent',
  danger: 'bg-[#B5434F] text-white hover:bg-[#9A3540] active:scale-[0.98]',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-12 px-6 text-base',
}

function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

/** A router link styled as a button — use for navigation so it stays a real link. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, typeof className === 'string' ? className : undefined)} {...props} />
}
