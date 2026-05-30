import type { WorldSetting } from '@/types'
import { Icon } from '@/components/ui'
import { getTagClass } from '@/stores/useWorldviewStore'

interface WorldviewCardProps {
  worldview: WorldSetting
  parent: WorldSetting | null
  multiSelectIds: string[]
  onCardClick: (id: string, e: React.MouseEvent) => void
  onSelect: (id: string) => void
}

export function WorldviewCard({ worldview: ws, parent, multiSelectIds, onCardClick, onSelect }: WorldviewCardProps) {
  const isMultiSelected = multiSelectIds.includes(ws.id)

  return (
    <div
      className={`wp-card${isMultiSelected ? ' multi-selected' : ''}`}
      onClick={(e) => onCardClick(ws.id, e)}
    >
      <div className="wpc-header">
        <div className="wpc-name">{ws.name}</div>
        {parent && <span className="wpc-parent-badge">{parent.name}</span>}
      </div>
      <div className="wpc-tags">
        {ws.tags?.map((t, i) => (
          <span key={i} className={`wpc-tag ${getTagClass(t)}`}>{t}</span>
        ))}
      </div>
      <div className="wpc-desc">{ws.description || ''}</div>
      <div className="wpc-footer">
        {ws.chapterIds && ws.chapterIds.length > 0 ? (
          <div className="wpc-chapters">
            <Icon name="book" size={12} /> 关联{ws.chapterIds.length}章
          </div>
        ) : (
          <div className="wpc-chapters no-link">
            <Icon name="book" size={12} /> 无关联
          </div>
        )}
        <button
          className="wpc-edit-btn"
          onClick={(e) => { e.stopPropagation(); onSelect(ws.id) }}
        >
          <Icon name="edit" size={12} />编辑
        </button>
      </div>
    </div>
  )
}
