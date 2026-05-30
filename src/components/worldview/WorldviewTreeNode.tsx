import type { WorldSetting } from '@/types'
import { Icon } from '@/components/ui'
import { getTagClass } from '@/stores/useWorldviewStore'

interface WorldviewTreeNodeProps {
  worldview: WorldSetting
  filteredSet: WorldSetting[]
  selectedId: string | null
  expandedTreeNodes: Record<string, boolean>
  onSelect: (id: string) => void
  onToggleNode: (id: string) => void
  getChildren: (parentId: string) => WorldSetting[]
}

export function WorldviewTreeNode({
  worldview: ws,
  filteredSet,
  selectedId,
  expandedTreeNodes,
  onSelect,
  onToggleNode,
  getChildren,
}: WorldviewTreeNodeProps) {
  const children = getChildren(ws.id).filter((c) => filteredSet.some((f) => f.id === c.id))
  const hasChildren = children.length > 0
  const isExpanded = expandedTreeNodes[ws.id] !== false
  const isSelected = selectedId === ws.id

  return (
    <div className="wp-tree-node">
      <div
        className={`wp-tree-item${isSelected ? ' selected' : ''}`}
        onClick={() => onSelect(ws.id)}
        style={{ cursor: 'pointer' }}
      >
        <span
          className={`wti-toggle${hasChildren ? (isExpanded ? ' expanded' : '') : ' empty'}`}
          onClick={(e) => { e.stopPropagation(); onToggleNode(ws.id) }}
        >
          {hasChildren ? (
            <Icon name="chevron-right" size={12} />
          ) : (
            <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="2" />
            </svg>
          )}
        </span>
        <span className="wti-name">{ws.name}</span>
        <div className="wti-tags">
          {ws.tags?.map((t, i) => (
            <span key={i} className={`wti-tag ${getTagClass(t)}`}>{t}</span>
          ))}
        </div>
      </div>
      {hasChildren && isExpanded && (
        <div className="wtn-children">
          {children.map((child) => (
            <WorldviewTreeNode
              key={child.id}
              worldview={child}
              filteredSet={filteredSet}
              selectedId={selectedId}
              expandedTreeNodes={expandedTreeNodes}
              onSelect={onSelect}
              onToggleNode={onToggleNode}
              getChildren={getChildren}
            />
          ))}
        </div>
      )}
    </div>
  )
}
