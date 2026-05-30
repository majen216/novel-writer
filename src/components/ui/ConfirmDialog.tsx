interface ConfirmDialogProps {
  title: string
  description: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, description, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div className="cp-confirm-overlay" onClick={onCancel}>
      <div className="cp-confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cp-confirm-title">{title}</div>
        <div className="cp-confirm-desc">{description}</div>
        <div className="cp-confirm-actions">
          <button className="cp-confirm-cancel" onClick={onCancel}>取消</button>
          <button className="cp-confirm-ok" onClick={onConfirm}>确认删除</button>
        </div>
      </div>
    </div>
  )
}
