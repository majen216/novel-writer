import { useState } from 'react'
import { Icon } from '@/components/ui'
import { useNovelStore } from '@/stores/useNovelStore'
import { getGenreLabel, getGenreIcon } from '@/constants/genres'
import { CreateNovelModal } from './CreateNovelModal'

export function NovelSelector() {
  const novels = useNovelStore((s) => s.novels)
  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const switchNovel = useNovelStore((s) => s.switchNovel)
  const deleteNovel = useNovelStore((s) => s.deleteNovel)
  const [open, setOpen] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const current = novels.find((n) => n.id === currentNovelId)

  return (
    <>
      <div className="novel-selector" onClick={() => setOpen(!open)}>
        <span className="ns-icon">{getGenreIcon(current?.genre || 'xuanhuan')}</span>
        <span className="ns-name">{current?.name || '未选择小说'}</span>
        <Icon name="chevronDown" size={12} />
      </div>

      {open && (
        <>
          <div className="ns-backdrop" onClick={() => setOpen(false)} />
          <div className="ns-dropdown">
            {novels.map((n) => (
              <div
                key={n.id}
                className={`ns-item ${n.id === currentNovelId ? 'active' : ''}`}
                onClick={() => { switchNovel(n.id); setOpen(false) }}
                onContextMenu={(e) => { e.preventDefault(); setConfirmDeleteId(n.id) }}
              >
                <span className="ns-item-icon">{getGenreIcon(n.genre)}</span>
                <span className="ns-item-name">{n.name}</span>
                <span className="ns-item-genre">{getGenreLabel(n.genre, n.customGenre)}</span>
              </div>
            ))}
            <div className="ns-divider" />
            <div className="ns-item ns-create" onClick={() => { setShowCreate(true); setOpen(false) }}>
              <Icon name="plus" size={14} />
              <span>新建小说</span>
            </div>
          </div>
        </>
      )}

      {showCreate && <CreateNovelModal onClose={() => setShowCreate(false)} />}

      {confirmDeleteId && (
        <div className="cp-confirm-overlay" onClick={() => setConfirmDeleteId(null)}>
          <div className="cp-confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cp-confirm-title">确认删除此小说？</div>
            <div className="cp-confirm-desc">删除后所有关联的章节、世界观、角色、剧情数据将一并清除，无法恢复。</div>
            <div className="cp-confirm-actions">
              <button className="cp-confirm-cancel" onClick={() => setConfirmDeleteId(null)}>取消</button>
              <button className="cp-confirm-ok" onClick={async () => {
                await deleteNovel(confirmDeleteId)
                setConfirmDeleteId(null)
              }}>确认删除</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
