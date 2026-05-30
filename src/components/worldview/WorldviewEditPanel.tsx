import type { WorldSetting, TagConfig, Chapter, PlotPoint } from '@/types'
import { Icon } from '@/components/ui'
import { getTagClass } from '@/stores/useWorldviewStore'

interface WorldviewEditPanelProps {
  selectedWs: WorldSetting
  editName: string
  editDesc: string
  customTagInput: string
  tagAddOpen: boolean
  tagConfigs: TagConfig[]
  chapters: Chapter[]
  plots: PlotPoint[]
  worldviews: WorldSetting[]
  breadcrumb: WorldSetting[]
  children: WorldSetting[]
  onSetEditName: (v: string) => void
  onSetEditDesc: (v: string) => void
  onSetCustomTagInput: (v: string) => void
  onSetTagAddOpen: (v: boolean) => void
  onAddTag: (id: string, tagName: string) => void
  onRemoveTag: (id: string, tagIndex: number) => void
  onAddCustomTag: () => void
  onChangeParent: (id: string, parentId: string | null) => void
  onAddChapterLink: (wsId: string, chapterId: string) => void
  onRemoveChapterLink: (wsId: string, chapterId: string) => void
  onBackToList: () => void
  onSelect: (id: string) => void
  onSave: () => void
  onDelete: () => void
  onAIExpand: () => void
  isStreaming: boolean
  saveState: 'idle' | 'saving' | 'saved'
  tagAddRef: React.RefObject<HTMLDivElement | null>
  chapterAddRef: React.RefObject<HTMLDivElement | null>
  chapterSelectOpen: boolean
  chapterSearch: string
  setChapterSelectOpen: (v: boolean) => void
  setChapterSearch: (v: string) => void
}

export function WorldviewEditPanel({
  selectedWs,
  editName,
  editDesc,
  customTagInput,
  tagAddOpen,
  tagConfigs,
  chapters,
  plots,
  worldviews,
  breadcrumb,
  children,
  onSetEditName,
  onSetEditDesc,
  onSetCustomTagInput,
  onSetTagAddOpen,
  onAddTag,
  onRemoveTag,
  onAddCustomTag,
  onChangeParent,
  onAddChapterLink,
  onRemoveChapterLink,
  onBackToList,
  onSelect,
  onSave,
  onDelete,
  onAIExpand,
  isStreaming,
  saveState,
  tagAddRef,
  chapterAddRef,
  chapterSelectOpen,
  chapterSearch,
  setChapterSelectOpen,
  setChapterSearch,
}: WorldviewEditPanelProps) {
  return (
    <>
      <button className="wp-back-btn" onClick={onBackToList}>
        <Icon name="chevron-right" size={14} />返回列表
      </button>
      <div className="wp-breadcrumb">
        {breadcrumb.map((item, idx) => (
          <span key={item.id}>
            {idx > 0 && <span className="wb-sep">/</span>}
            {idx === breadcrumb.length - 1 ? (
              <span className="wb-current">{item.name}</span>
            ) : (
              <span className="wb-item" onClick={() => onSelect(item.id)}>{item.name}</span>
            )}
          </span>
        ))}
      </div>

      <div className="wp-edit-section">
        <div className="wp-edit-label">名称</div>
        <input className="wp-edit-input" value={editName} onChange={(e) => onSetEditName(e.target.value)} />
      </div>

      <div className="wp-edit-section">
        <div className="wp-edit-label">标签</div>
        <div className="wp-tag-chips">
          {selectedWs.tags?.map((t, idx) => (
            <span key={idx} className={`wp-tag-chip ${getTagClass(t)}`}>
              {t}
              <span className="wtc-remove" onClick={() => onRemoveTag(selectedWs.id, idx)}>×</span>
            </span>
          ))}
          <div className="wp-tag-add-dropdown" ref={tagAddRef}>
            <button className="wp-tag-add-btn" onClick={() => onSetTagAddOpen(!tagAddOpen)}>+ 添加标签</button>
            <div className={`wp-tag-add-menu${tagAddOpen ? ' open' : ''}`}>
              {tagConfigs.filter((tag) => !selectedWs.tags?.includes(tag.name)).map((tag) => (
                <div
                  key={tag.id}
                  className="wtm-item"
                  onClick={() => onAddTag(selectedWs.id, tag.name)}
                >
                  <span className="wtm-dot" style={{ background: tag.color }} />
                  {tag.name}
                </div>
              ))}
              <div className="wtm-custom">
                <input
                  type="text"
                  placeholder="自定义标签..."
                  value={customTagInput}
                  onChange={(e) => onSetCustomTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') onAddCustomTag() }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wp-edit-section">
        <div className="wp-edit-label">从属于</div>
        <select
          className="wp-edit-select"
          value={selectedWs.parentId || ''}
          onChange={(e) => onChangeParent(selectedWs.id, e.target.value || null)}
        >
          <option value="">无（顶级）</option>
          {(() => {
            const getDescendantIds = (id: string): string[] => {
              const ch = worldviews.filter((w) => w.parentId === id)
              return ch.flatMap((c) => [c.id, ...getDescendantIds(c.id)])
            }
            const excludeIds = new Set([selectedWs.id, ...getDescendantIds(selectedWs.id)])
            return worldviews.filter((w) => !excludeIds.has(w.id))
          })().map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
      </div>

      {children.length > 0 && (
        <div className="wp-edit-section">
          <div className="wp-edit-label">子条目</div>
          <div className="wp-child-chips">
            {children.map((child) => (
              <span key={child.id} className="wp-child-chip" onClick={() => onSelect(child.id)}>
                {child.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="wp-edit-section">
        <div className="wp-edit-label">描述</div>
        <textarea className="wp-edit-textarea" value={editDesc} onChange={(e) => onSetEditDesc(e.target.value)} />
      </div>

      <div className="wp-edit-section">
        <div className="wp-edit-label">关联章节</div>
        <div className="wp-chapter-chips">
          {selectedWs.chapterIds?.map((cid) => {
            const ch = chapters.find((c) => c.id === cid)
            const chTitle = ch ? (ch.title.length > 8 ? ch.title.slice(0, 8) + '...' : ch.title) : cid
            return (
              <span key={cid} className="wp-chapter-chip">
                CH.{ch ? String(chapters.indexOf(ch) + 1).padStart(2, '0') : '?'} {chTitle}
                <span className="wcc-remove" onClick={() => onRemoveChapterLink(selectedWs.id, cid)}>×</span>
              </span>
            )
          })}
          <div className="wp-chapter-add-dropdown" ref={chapterAddRef}>
            <button className="wp-chapter-add-btn" onClick={() => { setChapterSelectOpen(!chapterSelectOpen); setChapterSearch('') }}>+ 关联</button>
            <div className={`wp-chapter-select-menu${chapterSelectOpen ? ' open' : ''}`}>
              <div className="wcs-search">
                <Icon name="search" size={12} />
                <input
                  type="text"
                  placeholder="搜索章节编号或名称..."
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  autoFocus
                />
              </div>
              {(() => {
                const unlinked = chapters.filter((ch) => !selectedWs.chapterIds?.includes(ch.id))
                const q = chapterSearch.trim().toLowerCase()
                const filtered = q
                  ? unlinked.filter((ch) => {
                      const idx = chapters.indexOf(ch)
                      const num = String(idx + 1).padStart(2, '0')
                      return num.includes(q) || ch.title.toLowerCase().includes(q)
                    })
                  : unlinked
                return filtered.length === 0 ? (
                  <div className="wcs-empty">{unlinked.length === 0 ? '所有章节已关联' : '无匹配章节'}</div>
                ) : (
                  filtered.map((ch) => {
                    const idx = chapters.indexOf(ch)
                    return (
                      <div
                        key={ch.id}
                        className="wcs-item"
                        onClick={() => onAddChapterLink(selectedWs.id, ch.id)}
                      >
                        CH.{String(idx + 1).padStart(2, '0')} {ch.title}
                      </div>
                    )
                  })
                )
              })()}
            </div>
          </div>
        </div>
      </div>

      {(() => {
        const linkedPlots = plots.filter((p) => p.linkedWorldIds.includes(selectedWs.id))
        return linkedPlots.length > 0 ? (
          <div className="wp-edit-section">
            <div className="wp-edit-label">关联剧情</div>
            <div className="wp-chapter-chips">
              {linkedPlots.map((p) => (
                <span key={p.id} className="wp-chapter-chip" style={{ cursor: 'default' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: p.type === 'main' ? 'var(--accent-sky)' : 'var(--accent-lavender)', flexShrink: 0 }} />
                    {p.name}
                  </span>
                </span>
              ))}
            </div>
          </div>
        ) : null
      })()}

      <div className="wp-edit-actions">
        <button className={`wpe-btn wpe-btn-save${saveState === 'saving' ? ' saving' : ''}${saveState === 'saved' ? ' saved' : ''}`} onClick={onSave}>
          <Icon name={saveState === 'saved' ? 'check' : 'save'} size={14} />
          {saveState === 'saved' ? '已保存' : '保存'}
        </button>
        <button className="wpe-btn wpe-btn-delete" onClick={onDelete}>
          <Icon name="trash" size={14} />删除
        </button>
        <button className={`wpe-btn wpe-btn-ai${isStreaming ? ' ai-loading' : ''}`} onClick={onAIExpand} disabled={isStreaming} title="AI将根据当前设定展开更详细的世界观描述">
          <Icon name="zap" size={14} />{isStreaming ? 'AI展开中...' : 'AI展开设定'}
        </button>
      </div>
    </>
  )
}
