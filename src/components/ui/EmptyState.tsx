import { cn } from '@/utils/cn'
import { Icon } from './Icon'
import { Button } from './Button'

interface EmptyStateProps {
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center')}>
      <Icon name="file-text" size={40} className="text-[var(--text-dim)] mb-4" />
      <p className="text-[var(--text-secondary)] text-sm font-medium mb-1">{title}</p>
      {description && <p className="text-[var(--text-dim)] text-xs mb-4">{description}</p>}
      {action && (
        <Button variant="primary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
