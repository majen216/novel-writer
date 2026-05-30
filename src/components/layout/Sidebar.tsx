import { useEffect, useState, useRef } from 'react'
import { Icon } from '@/components/ui'
import { useChapterStore } from '@/stores/useChapterStore'
import { useNovelStore } from '@/stores/useNovelStore'
import * as chapterService from '@/services/chapterService'

export function Sidebar() {
  const chapters = useChapterStore((s) => s.chapters)
  const currentId = useChapterStore((s) => s.currentId)
  const selectChapter = useChapterStore((s) => s.selectChapter)
  const createChapter = useChapterStore((s) => s.createChapter)
  const deleteChapter = useChapterStore((s) => s.deleteChapter)
  const loadChapters = useChapterStore((s) => s.loadChapters)
  const novelLoading = useNovelStore((s) => s.loading)
  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const dragCounterRef = useRef(0)

  useEffect(() => {
    if (!novelLoading && currentNovelId) {
      loadChapters(currentNovelId)
    }
  }, [novelLoading, currentNovelId, loadChapters])

  const handleAdd = async () => {
    await createChapter()
  }

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    setConfirmDeleteId(id)
  }

  const handleConfirmDelete = async () => {
    if (confirmDeleteId) {
      await deleteChapter(confirmDeleteId)
      setConfirmDeleteId(null)
    }
  }

  const handleDragStart = (idx: number) => {
    setDragIdx(idx)
  }

  const handleDragEnter = (idx: number) => {
    dragCounterRef.current++
    setDragOverIdx(idx)
  }

  const handleDragLeave = () => {
    dragCounterRef.current--
    if (dragCounterRef.current === 0) {
      setDragOverIdx(null)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null)
      setDragOverIdx(null)
      dragCounterRef.current = 0
      return
    }
    const reordered = [...chapters]
    const [moved] = reordered.splice(dragIdx, 1)
    reordered.splice(targetIdx, 0, moved)
    const orderedIds = reordered.map((c) => c.id)
    setDragIdx(null)
    setDragOverIdx(null)
    dragCounterRef.current = 0
    await chapterService.reorderChapters(useNovelStore.getState().currentNovelId, orderedIds)
    await loadChapters()
  }

  const handleDragEnd = () => {
    setDragIdx(null)
    setDragOverIdx(null)
    dragCounterRef.current = 0
  }

  return (
    <aside className="sidebar-left">
      <div className="sl-header">
        <span>章节</span>
        <button className="btn-add" onClick={handleAdd}>
          <Icon name="plus" size={14} />
        </button>
      </div>

      {chapters.length === 0 && (
        <div className="sr-empty">
          <p>暂无章节，点击 + 新建</p>
        </div>
      )}

      {chapters.map((ch, idx) => (
        <div
          key={ch.id}
          className={`chapter-item ${currentId === ch.id ? 'active' : ''} ${ch.status === 'draft' ? 'draft' : ''}${dragIdx === idx ? ' dragging' : ''}${dragOverIdx === idx ? ' drag-over' : ''}`}
          onClick={() => selectChapter(ch.id)}
          onContextMenu={(e) => handleContextMenu(e, ch.id)}
          draggable
          onDragStart={() => handleDragStart(idx)}
          onDragEnter={() => handleDragEnter(idx)}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={() => handleDrop(idx)}
          onDragEnd={handleDragEnd}
        >
          <div className="ch-num">
            <span className={`status-dot ${ch.status === 'published' ? 'done' : ch.status === 'draft' ? 'draft' : 'blank'}`} />
            CH.{String(idx + 1).padStart(2, '0')}
          </div>
          <div className="ch-title">{ch.title || '未命名章节'}</div>
          {ch.wordCount > 0 && (
            <div className="ch-meta">
              <span>{ch.wordCount.toLocaleString()} 字</span>
            </div>
          )}
        </div>
      ))}

      {confirmDeleteId && (
        <div className="cp-confirm-overlay" onClick={() => setConfirmDeleteId(null)}>
          <div className="cp-confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cp-confirm-title">确认删除此章节？</div>
            <div className="cp-confirm-desc">删除后无法恢复，关联的世界观、角色和剧情引用将被清除。</div>
            <div className="cp-confirm-actions">
              <button className="cp-confirm-cancel" onClick={() => setConfirmDeleteId(null)}>取消</button>
              <button className="cp-confirm-ok" onClick={handleConfirmDelete}>确认删除</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
