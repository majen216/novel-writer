import { Icon } from '@/components/ui'
import type { Character } from '@/types'

interface CharacterCardProps {
  character: Character
  multiSelectIds: string[]
  onCardClick: (id: string, e: React.MouseEvent) => void
  onOpenDrawer: (worldId: string) => void
  onSelect: (id: string) => void
}

export function CharacterCard({ character: ch, multiSelectIds, onCardClick, onOpenDrawer, onSelect }: CharacterCardProps) {
  const isMultiSelected = multiSelectIds.includes(ch.id)
  return (
    <div
      key={ch.id}
      className={`cp-card${isMultiSelected ? ' multi-selected' : ''}`}
      onClick={(e) => onCardClick(ch.id, e)}
    >
      <div className="cpc-header">
        <div>
          <span className="cpc-name">{ch.name}</span>
          {ch.alias && <span className="cpc-alias">{ch.alias}</span>}
        </div>
        <span className={`cpc-status cp-status-${ch.status}`}>
          {ch.status === 'active' ? '活跃' : ch.status === 'left' ? '离开' : ch.status === 'dead' ? '死亡' : '未出场'}
        </span>
      </div>
      <div className="cpc-tags">
        {ch.tags?.map((t, i) =>
          t.type === 'worldview' && t.worldId ? (
            <span
              key={i}
              className="cpc-tag cpc-tag-worldview"
              onClick={(e) => {
                e.stopPropagation()
                onOpenDrawer(t.worldId!)
              }}
              title="点击查看世界观"
            >
              {t.name}
            </span>
          ) : (
            <span key={i} className={`cpc-tag cpc-tag-${t.type}`}>
              {t.name}
            </span>
          )
        )}
      </div>
      <div className="cpc-meta">
        {ch.realm && (
          <span className="cpc-realm">
            <Icon name="zap" size={12} />
            {ch.realm}
          </span>
        )}
        {ch.affiliation && (
          <span className="cpc-aff">
            <Icon name="home" size={12} />
            {ch.affiliation}
          </span>
        )}
      </div>
      <div className="cpc-desc">{ch.personality || ch.background || ''}</div>
      <div className="cpc-footer">
        <div className="cpc-rels">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width={12} height={12}>
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="18" cy="6" r="2.5" />
            <circle cx="12" cy="16" r="2.5" />
            <line x1="8" y1="7.5" x2="10" y2="14" />
            <line x1="16" y1="7.5" x2="14" y2="14" />
          </svg>
          {ch.relationships?.length || 0}个关联
        </div>
        <button
          className="cpc-edit-btn"
          onClick={(e) => {
            e.stopPropagation()
            onSelect(ch.id)
          }}
        >
          <Icon name="edit" size={12} />编辑
        </button>
      </div>
    </div>
  )
}
