import { useState } from 'react'
import { useNovelStore } from '@/stores/useNovelStore'
import { GENRE_OPTIONS } from '@/constants/genres'
import type { Genre } from '@/types'

interface CreateNovelModalProps {
  onClose: () => void
}

export function CreateNovelModal({ onClose }: CreateNovelModalProps) {
  const [name, setName] = useState('')
  const [genre, setGenre] = useState<Genre>('xuanhuan')
  const [customGenre, setCustomGenre] = useState('')
  const [description, setDescription] = useState('')
  const createNovel = useNovelStore((s) => s.createNovel)
  const switchNovel = useNovelStore((s) => s.switchNovel)

  const handleCreate = async () => {
    if (!name.trim()) return
    const id = await createNovel(name.trim(), genre, description.trim() || undefined, genre === 'custom' ? customGenre.trim() || undefined : undefined)
    await switchNovel(id)
    onClose()
  }

  return (
    <div className="cn-overlay" onClick={onClose}>
      <div className="cn-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cn-title">新建小说</div>

        <div className="cn-field">
          <label>名称</label>
          <input
            className="cn-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="输入小说名称"
            autoFocus
          />
        </div>

        <div className="cn-field">
          <label>题材</label>
          <div className="cn-genre-grid">
            {GENRE_OPTIONS.map((g) => (
              <button
                key={g.value}
                className={`cn-genre-item ${genre === g.value ? 'active' : ''}`}
                onClick={() => setGenre(g.value)}
              >
                <span className="cn-genre-icon">{g.icon}</span>
                <span>{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {genre === 'custom' && (
          <div className="cn-field">
            <label>自定义题材名</label>
            <input
              className="cn-input"
              value={customGenre}
              onChange={(e) => setCustomGenre(e.target.value)}
              placeholder="输入自定义题材名称"
            />
          </div>
        )}

        <div className="cn-field">
          <label>简介</label>
          <textarea
            className="cn-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="简要描述你的小说（可选）"
            rows={3}
          />
        </div>

        <div className="cn-actions">
          <button className="cn-cancel" onClick={onClose}>取消</button>
          <button className="cn-ok" onClick={handleCreate} disabled={!name.trim()}>创建</button>
        </div>
      </div>
    </div>
  )
}
