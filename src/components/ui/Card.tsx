import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  hover?: boolean
}

export function Card({ children, className, onClick, hover }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-[var(--radius-md)] backdrop-blur-xl shadow-[var(--shadow-card)]',
        hover && 'hover:bg-[var(--bg-card-hover)] hover:shadow-[var(--shadow-card-hover)] hover:border-[var(--border-glow)] transition-all duration-300',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  )
}
