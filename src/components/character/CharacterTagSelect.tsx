import { useState } from 'react'
import { Icon } from '@/components/ui'
import type { Character, TagConfig } from '@/types'
import type { WorldSetting } from '@/types'

interface CharacterTagSelectProps {
  tagSelectTargetId: string | null
  tagSelectChar: Character | null | undefined
  worldviews: WorldSetting[]
  characterTags: TagConfig[]
  onAddPresetTag: (tagName: string) => void
  onAddWorldviewTag: (worldId: string, worldName: string) => void
  onAddCustomTag: (input: string, createWv: boolean, wvName: string, wvDesc: string, wvParent: string) => void
  onClose: () => void
}

export function CharacterTagSelect({ tagSelectTargetId, tagSelectChar, worldviews, characterTags, onAddPresetTag, onAddWorldviewTag, onAddCustomTag, onClose }: CharacterTagSelectProps) {
  const [wvSearch, setWvSearch] = useState('')
  const [customTagInput, setCustomTagInput] = useState('')
  const [createWvCheck, setCreateWvCheck] = useState(false)
  const [quickWvName, setQuickWvName] = useState('')
  const [quickWvDesc, setQuickWvDesc] = useState('')
  const [quickWvParent, setQuickWvParent] = useState('')

  if (!tagSelectTargetId) return null

  const filteredWorldviews = worldviews.filter((ws) => {
    if (!wvSearch.trim()) return true
    return ws.name.toLowerCase().includes(wvSearch.trim().toLowerCase())
  })

  const handleAddCustomTag = () => {
    onAddCustomTag(customTagInput, createWvCheck, quickWvName, quickWvDesc, quickWvParent)
    setCustomTagInput('')
    setCreateWvCheck(false)
    setQuickWvName('')
    setQuickWvDesc('')
    setQuickWvParent('')
  }

  return (
    <div className="cp-tag-select-popup" style={{ display: 'flex' }}>
      <div className="cp-tsp-dialog">
        <div className="cp-tsp-header">
          <span>选择标签来源</span>
          <button onClick={onClose}>
            <Icon name="x" size={14} />
          </button>
        </div>
        <div className="cp-tsp-section">
          <div className="cp-tsp-label">预设角色标签</div>
          <div className="cp-tsp-options">
            {characterTags.map((t) => t.name).filter(
              (tag) =>
                !tagSelectChar?.tags?.some((t) => t.name === tag && t.type === 'preset')
            ).length === 0 ? (
              <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                所有预设标签已添加
              </span>
            ) : (
              characterTags.map((t) => t.name).filter(
                (tag) =>
                  !tagSelectChar?.tags?.some((t) => t.name === tag && t.type === 'preset')
              ).map((tag) => (
                <span
                  key={tag}
                  className="cp-tsp-tag preset"
                  onClick={() => onAddPresetTag(tag)}
                >
                  {tag}
                </span>
              ))
            )}
          </div>
        </div>
        <div className="cp-tsp-section">
          <div className="cp-tsp-label">关联世界观</div>
          <input
            type="text"
            placeholder="搜索世界观..."
            value={wvSearch}
            onChange={(e) => setWvSearch(e.target.value)}
          />
          <div className="cp-tsp-options">
            {filteredWorldviews.filter(
              (ws) =>
                !tagSelectChar?.tags?.some(
                  (t) => t.type === 'worldview' && t.worldId === ws.id
                )
            ).length === 0 ? (
              <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>无可用的世界观</span>
            ) : (
              filteredWorldviews
                .filter(
                  (ws) =>
                    !tagSelectChar?.tags?.some(
                      (t) => t.type === 'worldview' && t.worldId === ws.id
                    )
                )
                .map((ws) => (
                  <span
                    key={ws.id}
                    className="cp-tsp-tag worldview"
                    onClick={() => onAddWorldviewTag(ws.id, ws.name)}
                  >
                    {ws.name}
                  </span>
                ))
            )}
          </div>
        </div>
        <div className="cp-tsp-section">
          <div className="cp-tsp-label">自定义</div>
          <div className="cp-tsp-row">
            <input
              type="text"
              placeholder="输入标签名..."
              value={customTagInput}
              onChange={(e) => setCustomTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddCustomTag()
              }}
            />
            <button className="cp-tsp-btn primary" onClick={handleAddCustomTag}>
              添加
            </button>
          </div>
          <label
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              marginTop: 4,
            }}
          >
            <input
              type="checkbox"
              checked={createWvCheck}
              onChange={(e) => setCreateWvCheck(e.target.checked)}
            />
            同时创建为新世界观
          </label>
        </div>
        {createWvCheck && (
          <div className="cp-quick-wv-form">
            <div className="cp-tsp-label" style={{ color: 'var(--accent-sky)' }}>
              快速创建世界观
            </div>
            <input
              type="text"
              placeholder="世界观名称"
              value={quickWvName}
              onChange={(e) => setQuickWvName(e.target.value)}
            />
            <textarea
              className="cp-edit-textarea"
              placeholder="描述..."
              style={{ minHeight: 60 }}
              value={quickWvDesc}
              onChange={(e) => setQuickWvDesc(e.target.value)}
            />
            <select
              value={quickWvParent}
              onChange={(e) => setQuickWvParent(e.target.value)}
            >
              <option value="">无（顶级）</option>
              {worldviews.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>
            <div className="cpq-actions" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="cp-tsp-btn primary" onClick={handleAddCustomTag}>
                创建世界观 + 关联标签
              </button>
              <button
                className="cp-tsp-btn"
                onClick={() => {
                  setCreateWvCheck(false)
                  setQuickWvName('')
                  setQuickWvDesc('')
                  setQuickWvParent('')
                }}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
