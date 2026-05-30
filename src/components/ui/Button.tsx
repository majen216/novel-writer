import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold'
  size?: 'sm' | 'md'
  children: ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}

const variantStyles: Record<string, string> = {
  primary: 'bg-[var(--accent-lavender)] text-white hover:opacity-90',
  secondary: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-glow)]',
  ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)]',
  danger: 'bg-red-600/20 text-red-400 hover:bg-red-600/30',
  gold: 'bg-[var(--accent-gold)] text-[var(--bg-deep)] font-semibold hover:opacity-90',
}

const sizeStyles: Record<string, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  children,
  onClick,
  className,
  disabled,
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'rounded-[var(--radius-sm)] transition-all duration-200',
        variantStyles[variant],
        sizeStyles[size],
        disabled && 'opacity-50 cursor-not-allowed',
        className,
      )}
    >
      {children}
    </button>
  )
}
