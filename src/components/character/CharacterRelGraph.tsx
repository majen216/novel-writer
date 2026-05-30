import { useState } from 'react'
import { Icon } from '@/components/ui'
import type { Character, CharacterRelationship } from '@/types'

interface RelTip {
  top: number
  left: number
  rel: CharacterRelationship
  target: Character | undefined
}

interface CharacterRelGraphProps {
  filteredWithRels: Character[]
  allCharacters: Character[]
  onSelect: (id: string) => void
  setViewMode: (m: 'grid' | 'relgraph') => void
}

export function CharacterRelGraph({ filteredWithRels, allCharacters, onSelect, setViewMode }: CharacterRelGraphProps) {
  const [relGraphOrder, setRelGraphOrder] = useState<string[]>(() => filteredWithRels.map((c) => c.id))
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [relTip, setRelTip] = useState<RelTip | null>(null)

  if (filteredWithRels.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>
        暂无关系数据，请先为角色添加关系
      </div>
    )
  }

  const ordered = relGraphOrder.length === filteredWithRels.length
    ? relGraphOrder
        .map((id) => filteredWithRels.find((c) => c.id === id))
        .filter(Boolean) as Character[]
    : filteredWithRels

  const handleDragStart = (idx: number) => {
    setDragIdx(idx)
  }
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    setDragOverIdx(idx)
  }
  const handleDragEnd = () => {
    if (dragIdx !== null && dragOverIdx !== null && dragIdx !== dragOverIdx) {
      const newOrder = [...ordered]
      const [moved] = newOrder.splice(dragIdx, 1)
      newOrder.splice(dragOverIdx, 0, moved)
      setRelGraphOrder(newOrder.map((c) => c.id))
    }
    setDragIdx(null)
    setDragOverIdx(null)
  }

  return (
    <>
      <div className="cp-rel-graph">
        {ordered.map((ch, idx) => {
          const rels = ch.relationships!
          return (
            <div
              key={ch.id}
              className={`cp-rel-group${dragIdx === idx ? ' dragging' : ''}${dragOverIdx === idx ? ' drag-over' : ''}`}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragEnd={handleDragEnd}
            >
              <div className="cp-rel-group-title">
                <Icon name="user" size={16} />
                {ch.name}
              </div>
              <div className="cp-rel-list">
                {rels.map((rel, ri) => {
                  const target = allCharacters.find((c) => c.id === rel.targetId)
                  const targetName = target ? target.name : rel.targetId
                  return (
                    <div
                      key={ri}
                      className="cp-rel-list-item"
                      onClick={() => { onSelect(rel.targetId); setViewMode('split') }}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setRelTip({ top: rect.bottom + 6, left: rect.left, rel, target })
                      }}
                      onMouseLeave={() => setRelTip(null)}
                    >
                      <span className="crli-type">{rel.type}</span>
                      <span className="crli-arrow">→</span>
                      <span className="crli-name">{targetName}</span>
                      <span className="crli-desc">{rel.description || ''}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      {relTip && (
        <div
          className="crli-tip"
          style={{ position: 'fixed', top: relTip.top, left: relTip.left }}
        >
          <div className="crli-tip-row"><span className="crli-tip-label">关系</span><span>{relTip.rel.type}</span></div>
          <div className="crli-tip-row"><span className="crli-tip-label">对象</span><span>{relTip.target?.name || relTip.rel.targetId}{relTip.target?.alias ? `（${relTip.target.alias}）` : ''}</span></div>
          {relTip.rel.description && <div className="crli-tip-row"><span className="crli-tip-label">详情</span><span>{relTip.rel.description}</span></div>}
          {relTip.target?.realm && <div className="crli-tip-row"><span className="crli-tip-label">境界</span><span>{relTip.target.realm}</span></div>}
          {relTip.target?.affiliation && <div className="crli-tip-row"><span className="crli-tip-label">势力</span><span>{relTip.target.affiliation}</span></div>}
        </div>
      )}
    </>
  )
}
