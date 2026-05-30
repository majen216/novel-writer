import { useState, useEffect } from 'react'
import { Icon } from '@/components/ui'
import { tagService } from '@/services/tagService'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useNovelStore } from '@/stores/useNovelStore'
import type { TagConfig } from '@/types'

const COLOR_OPTIONS = [
  '#6ee7b7', '#a78bfa', '#7dd3fc', '#e8888a', '#d4a853',
  '#f472b6', '#fb923c', '#a3e635', '#38bdf8', '#c084fc',
]

const GROUP_OPTIONS = ['地理', '势力', '体系', '其他']

interface TagManagerProps {
  open: boolean
  onClose: () => void
  onTagsChange: () => void
}

export function TagManager({ open, onClose, onTagsChange }: TagManagerProps) {
  const [tags, setTags] = useState<TagConfig[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [editGroup, setEditGroup] = useState('')
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState(COLOR_OPTIONS[0])
  const [newTagGroup, setNewTagGroup] = useState('其他')

  const loadTags = async () => {
    const novelId = useNovelStore.getState().currentNovelId
    const data = await tagService.getAll(novelId)
    setTags(data)
  }

  useEffect(() => {
    if (open) loadTags()
  }, [open])

  const handleAdd = async () => {
    if (!newTagName.trim()) return
    const maxOrder = tags.reduce((max, t) => Math.max(max, t.order), 0)
    await tagService.create({
      novelId: useNovelStore.getState().currentNovelId,
      name: newTagName.trim(),
      color: newTagColor,
      group: newTagGroup,
      order: maxOrder + 1,
    })
    setNewTagName('')
    await loadTags()
    onTagsChange()
  }

  const handleStartEdit = (tag: TagConfig) => {
    setEditingId(tag.id)
    setEditName(tag.name)
    setEditColor(tag.color)
    setEditGroup(tag.group)
  }

  const handleSaveEdit = async () => {
    if (!editingId || !editName.trim()) return
    const oldTag = tags.find((t) => t.id === editingId)
    await tagService.update(editingId, {
      name: editName.trim(),
      color: editColor,
      group: editGroup,
    })
    if (oldTag && oldTag.name !== editName.trim()) {
      const { worldviews, updateWorldview } = useWorldviewStore.getState()
      for (const ws of worldviews) {
        if (ws.tags?.includes(oldTag.name)) {
          await updateWorldview(ws.id, {
            tags: ws.tags.map((t) => t === oldTag.name ? editName.trim() : t),
          })
        }
      }
    }
    setEditingId(null)
    await loadTags()
    onTagsChange()
  }

  const handleCancelEdit = () => {
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    const tag = tags.find((t) => t.id === id)
    await tagService.delete(id)
    if (tag) {
      const { worldviews, updateWorldview } = useWorldviewStore.getState()
      for (const ws of worldviews) {
        if (ws.tags?.includes(tag.name)) {
          await updateWorldview(ws.id, {
            tags: ws.tags.filter((t) => t !== tag.name),
          })
        }
      }
    }
    await loadTags()
    onTagsChange()
  }

  if (!open) return null

  // 按分组归类
  const grouped = GROUP_OPTIONS.reduce((acc, g) => {
    acc[g] = tags.filter((t) => t.group === g)
    return acc
  }, {} as Record<string, TagConfig[]>)
  // 未分类的
  const uncategorized = tags.filter((t) => !GROUP_OPTIONS.includes(t.group))
  if (uncategorized.length > 0) grouped['其他'] = [...(grouped['其他'] || []), ...uncategorized.filter((t) => t.group !== '其他')]
  // 合并自定义分组
  const customGroups = [...new Set(tags.filter((t) => !GROUP_OPTIONS.includes(t.group)).map((t) => t.group))]
  customGroups.forEach((g) => {
    if (g && !grouped[g]) grouped[g] = tags.filter((t) => t.group === g)
  })

  return (
    <div className="wp-ai-import-overlay open" onClick={onClose}>
      <div className="tm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="tm-header">
          <div className="tm-title">
            <Icon name="star" size={20} /> 标签管理
          </div>
          <button className="tm-close" onClick={onClose}>
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="tm-body">
          {/* 新建标签 */}
          <div className="tm-add-row">
            <input
              className="tm-input"
              type="text"
              placeholder="新标签名称..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
            />
            <div className="tm-color-picker">
              {COLOR_OPTIONS.map((c) => (
                <span
                  key={c}
                  className={`tm-color-dot${newTagColor === c ? ' selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setNewTagColor(c)}
                />
              ))}
            </div>
            <select
              className="tm-group-select"
              value={newTagGroup}
              onChange={(e) => setNewTagGroup(e.target.value)}
            >
              {GROUP_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <button className="tm-add-btn" onClick={handleAdd}>
              <Icon name="plus" size={14} /> 添加
            </button>
          </div>

          {/* 标签列表按分组 */}
          <div className="tm-list">
            {Object.entries(grouped).filter(([, items]) => items.length > 0).map(([group, items]) => (
              <div key={group} className="tm-group">
                <div className="tm-group-label">{group}</div>
                {items.map((tag) => (
                  <div key={tag.id} className="tm-tag-row">
                    {editingId === tag.id ? (
                      <>
                        <span className="tm-color-dot" style={{ background: editColor }} />
                        <input
                          className="tm-input-sm"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSaveEdit() }}
                          autoFocus
                        />
                        <div className="tm-color-picker-sm">
                          {COLOR_OPTIONS.map((c) => (
                            <span
                              key={c}
                              className={`tm-color-dot-sm${editColor === c ? ' selected' : ''}`}
                              style={{ background: c }}
                              onClick={() => setEditColor(c)}
                            />
                          ))}
                        </div>
                        <select
                          className="tm-group-select-sm"
                          value={editGroup}
                          onChange={(e) => setEditGroup(e.target.value)}
                        >
                          {GROUP_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                        <button className="tm-action-btn tm-save-btn" onClick={handleSaveEdit}>保存</button>
                        <button className="tm-action-btn tm-cancel-btn" onClick={handleCancelEdit}>取消</button>
                      </>
                    ) : (
                      <>
                        <span className="tm-color-dot" style={{ background: tag.color }} />
                        <span className="tm-tag-name">{tag.name}</span>
                        <span className="tm-tag-group-badge">{tag.group}</span>
                        <button className="tm-action-btn tm-edit-btn" onClick={() => handleStartEdit(tag)}>
                          <Icon name="edit" size={12} />
                        </button>
                        <button className="tm-action-btn tm-del-btn" onClick={() => handleDelete(tag.id)}>
                          <Icon name="trash" size={12} />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
