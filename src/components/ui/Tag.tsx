import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Icon } from './Icon'

interface TagProps {
  children: ReactNode
  variant?: 'default' | 'worldview' | 'preset' | 'custom'
  onRemove?: () => void
  onClick?: () => void
  className?: string
}

const variantStyles: Record<string, string> = {
  default: 'bg-[var(--accent-lavender-soft)] text-[var(--accent-lavender)] border-[var(--accent-lavender)]/20',
  worldview: 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]/20',
  preset: 'bg-[var(--accent-sky-soft)] text-[var(--accent-sky)] border-[var(--accent-sky)]/20',
  custom: 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)] border-[var(--accent-rose)]/20',
}

export function Tag({ children, variant = 'default', onRemove, onClick, className }: TagProps) {
  return (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full border',
        variantStyles[variant],
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {variant === 'worldview' && <Icon name="chevron-right" size={10} />}
      {children}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity"
        >
          <Icon name="x" size={10} />
        </button>
      )}
    </span>
  )
}
