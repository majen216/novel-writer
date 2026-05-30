import { useEffect, useState, useRef, useCallback } from 'react'
import { Icon } from '@/components/ui'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useWorldviewStore, getTagClass } from '@/stores/useWorldviewStore'
import { useChapterStore } from '@/stores/useChapterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useAIStore } from '@/stores/useAIStore'
import { useUIStore } from '@/stores/useUIStore'
import { useNovelStore } from '@/stores/useNovelStore'
import { TagManager } from './TagManager'
import { WorldviewCard } from './WorldviewCard'
import { WorldviewTreeNode } from './WorldviewTreeNode'
import { WorldviewEditPanel } from './WorldviewEditPanel'

export function WorldviewPage() {
  const worldviews = useWorldviewStore((s) => s.worldviews)
  const selectedId = useWorldviewStore((s) => s.selectedId)
  const searchQuery = useWorldviewStore((s) => s.searchQuery)
  const tagFilter = useWorldviewStore((s) => s.tagFilter)
  const viewMode = useWorldviewStore((s) => s.viewMode)
  const multiSelectIds = useWorldviewStore((s) => s.multiSelectIds)
  const expandedTreeNodes = useWorldviewStore((s) => s.expandedTreeNodes)
  const tagAddOpen = useWorldviewStore((s) => s.tagAddOpen)
  const loading = useWorldviewStore((s) => s.loading)
  const tagConfigs = useWorldviewStore((s) => s.tagConfigs)

  const loadWorldviews = useWorldviewStore((s) => s.loadWorldviews)
  const loadTagConfigs = useWorldviewStore((s) => s.loadTagConfigs)
  const select = useWorldviewStore((s) => s.select)
  const setSearch = useWorldviewStore((s) => s.setSearch)
  const toggleTagFilter = useWorldviewStore((s) => s.toggleTagFilter)
  const setViewMode = useWorldviewStore((s) => s.setViewMode)
  const toggleMultiSelect = useWorldviewStore((s) => s.toggleMultiSelect)
  const clearMultiSelect = useWorldviewStore((s) => s.clearMultiSelect)
  const toggleTreeNode = useWorldviewStore((s) => s.toggleTreeNode)
  const setTagAddOpen = useWorldviewStore((s) => s.setTagAddOpen)
  const createWorldview = useWorldviewStore((s) => s.createWorldview)
  const deleteWorldview = useWorldviewStore((s) => s.deleteWorldview)
  const batchDelete = useWorldviewStore((s) => s.batchDelete)
  const addTag = useWorldviewStore((s) => s.addTag)
  const removeTag = useWorldviewStore((s) => s.removeTag)
  const changeParent = useWorldviewStore((s) => s.changeParent)
  const addChapterLink = useWorldviewStore((s) => s.addChapterLink)
  const removeChapterLink = useWorldviewStore((s) => s.removeChapterLink)
  const backToList = useWorldviewStore((s) => s.backToList)

  const chapters = useChapterStore((s) => s.chapters)
  const plots = usePlotStore((s) => s.plots)
  const executeCommand = useAIStore((s) => s.executeCommand)
  const isStreaming = useAIStore((s) => s.isStreaming)
  const toggleAIPanel = useUIStore((s) => s.toggleAIPanel)

  const [tagDropdownOpen, setTagDropdownOpen] = useState(false)
  const [chapterSelectOpen, setChapterSelectOpen] = useState(false)
  const [chapterSearch, setChapterSearch] = useState('')
  const [customTagInput, setCustomTagInput] = useState('')
  const [transitioning, setTransitioning] = useState(false)
  const [wvSaveState, setWvSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'single' | 'batch'; ids: string[] } | null>(null)
  const [batchAction, setBatchAction] = useState<'tag' | 'parent' | 'chapter' | null>(null)
  const [batchTagInput, setBatchTagInput] = useState('')
  const [batchParentId, setBatchParentId] = useState('')
  const [batchChapterId, setBatchChapterId] = useState('')
  const [tagManagerOpen, setTagManagerOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const tagAddRef = useRef<HTMLDivElement>(null)
  const chapterAddRef = useRef<HTMLDivElement>(null)

  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const novelLoading = useNovelStore((s) => s.loading)

  useEffect(() => {
    if (!novelLoading && currentNovelId) {
      loadWorldviews(currentNovelId)
      loadTagConfigs(currentNovelId)
    }
  }, [novelLoading, currentNovelId, loadWorldviews, loadTagConfigs])

  useEffect(() => {
    const ws = selectedId ? worldviews.find((w) => w.id === selectedId) : null
    if (ws) {
      setEditName(ws.name)
      setEditDesc(ws.description || '')
    }
  }, [selectedId])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tagAddRef.current && !tagAddRef.current.contains(e.target as Node)) {
        setTagAddOpen(false)
      }
      if (chapterAddRef.current && !chapterAddRef.current.contains(e.target as Node)) {
        setChapterSelectOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [setTagAddOpen])

  const getFilteredData = useCallback(() => {
    const q = searchQuery.trim().toLowerCase()
    return worldviews.filter((ws) => {
      if (q) {
        const nameMatch = ws.name.toLowerCase().includes(q)
        const descMatch = (ws.description || '').toLowerCase().includes(q)
        if (!nameMatch && !descMatch) return false
      }
      if (tagFilter.length > 0) {
        const hasTag = ws.tags?.some((t) => tagFilter.includes(t))
        if (!hasTag) return false
      }
      return true
    })
  }, [worldviews, searchQuery, tagFilter])

  const filtered = getFilteredData()

  const total = worldviews.length
  const topLevel = worldviews.filter((ws) => !ws.parentId).length
  const childCount = worldviews.filter((ws) => ws.parentId).length
  const unlinked = worldviews.filter((ws) => !ws.chapterIds || ws.chapterIds.length === 0).length

  const getBreadcrumb = (id: string) => {
    const path: typeof worldviews = []
    let current = worldviews.find((ws) => ws.id === id)
    while (current) {
      path.unshift(current)
      current = current.parentId ? worldviews.find((ws) => ws.id === current!.parentId) : undefined
    }
    return path
  }

  const getChildren = (parentId: string) => worldviews.filter((ws) => ws.parentId === parentId)

  const selectedWs = selectedId ? worldviews.find((ws) => ws.id === selectedId) : null

  const handleSelect = (id: string) => {
    if (selectedId === id) return
    setTransitioning(true)
    setTimeout(() => {
      select(id)
      setTransitioning(false)
    }, 150)
  }

  const handleBackToList = () => {
    setTransitioning(true)
    setTimeout(() => {
      backToList()
      setTransitioning(false)
    }, 150)
  }

  const handleCardClick = (id: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      toggleMultiSelect(id)
      return
    }
    clearMultiSelect()
    handleSelect(id)
  }

  const handleSave = async () => {
    if (!selectedWs) return
    setWvSaveState('saving')
    await useWorldviewStore.getState().updateWorldview(selectedWs.id, {
      name: editName.trim() || selectedWs.name,
      description: editDesc.trim(),
    })
    setWvSaveState('saved')
    setTimeout(() => setWvSaveState('idle'), 1500)
  }

  const handleAddCustomTag = async () => {
    if (!selectedWs || !customTagInput.trim()) return
    await addTag(selectedWs.id, customTagInput.trim())
    setCustomTagInput('')
  }

  const handleBatchTag = async () => {
    if (!batchTagInput.trim() || multiSelectIds.length === 0) return
    for (const id of multiSelectIds) {
      await addTag(id, batchTagInput.trim())
    }
    setBatchTagInput('')
    setBatchAction(null)
  }

  const handleBatchParent = async () => {
    if (!batchParentId || multiSelectIds.length === 0) return
    for (const id of multiSelectIds) {
      await updateWorldview(id, { parentId: batchParentId })
    }
    setBatchParentId('')
    setBatchAction(null)
  }

  const handleBatchChapter = async () => {
    if (!batchChapterId || multiSelectIds.length === 0) return
    for (const id of multiSelectIds) {
      const ws = worldviews.find((w) => w.id === id)
      if (ws && !ws.chapterIds?.includes(batchChapterId)) {
        await updateWorldview(id, { chapterIds: [...(ws.chapterIds || []), batchChapterId] })
      }
    }
    setBatchChapterId('')
    setBatchAction(null)
  }

  const handleAIExpand = async () => {
    if (!selectedWs || isStreaming) return
    try {
      await executeCommand('expand', {
        selectedText: `${selectedWs.name}：${editDesc || selectedWs.description || ''}`,
        worldviews: worldviews.filter((w) => w.id === selectedWs.id || w.parentId === selectedWs.id),
      })
      if (!useUIStore.getState().aiPanelOpen) toggleAIPanel()
    } catch (err) {
      console.error('AI expand failed:', err)
    }
  }

  const handleSelectChapterLink = async (wsId: string, chapterId: string) => {
    await addChapterLink(wsId, chapterId)
    setChapterSelectOpen(false)
  }

  const renderContent = () => {
    if (selectedId && selectedWs) {
      return (
        <div className="wp-split">
          <div className="wp-split-list">
            {viewMode === 'grid' ? (
              filtered.map((ws) => (
                <div
                  key={ws.id}
                  className={`wsl-card${ws.id === selectedId ? ' active' : ''}`}
                  onClick={() => handleSelect(ws.id)}
                >
                  <div className="wsl-name">{ws.name}</div>
                  <div className="wsl-tags">
                    {ws.tags?.map((t, i) => (
                      <span key={i} className={`wsl-tag ${getTagClass(t)}`}>{t}</span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="wp-tree" style={{ padding: 0, overflowY: 'auto' }}>
                {filtered.filter((ws) => !ws.parentId).map((ws) => (
                  <WorldviewTreeNode
                    key={ws.id}
                    worldview={ws}
                    filteredSet={filtered}
                    selectedId={selectedId}
                    expandedTreeNodes={expandedTreeNodes}
                    onSelect={handleSelect}
                    onToggleNode={toggleTreeNode}
                    getChildren={getChildren}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="wp-edit-panel" key={selectedId}>
            <WorldviewEditPanel
              selectedWs={selectedWs}
              editName={editName}
              editDesc={editDesc}
              customTagInput={customTagInput}
              tagAddOpen={tagAddOpen}
              tagConfigs={tagConfigs}
              chapters={chapters}
              plots={plots}
              worldviews={worldviews}
              breadcrumb={getBreadcrumb(selectedWs.id)}
              children={getChildren(selectedWs.id)}
              onSetEditName={setEditName}
              onSetEditDesc={setEditDesc}
              onSetCustomTagInput={setCustomTagInput}
              onSetTagAddOpen={setTagAddOpen}
              onAddTag={addTag}
              onRemoveTag={removeTag}
              onAddCustomTag={handleAddCustomTag}
              onChangeParent={changeParent}
              onAddChapterLink={handleSelectChapterLink}
              onRemoveChapterLink={removeChapterLink}
              onBackToList={handleBackToList}
              onSelect={handleSelect}
              onSave={handleSave}
              onDelete={() => setConfirmDelete({ type: 'single', ids: [selectedWs.id] })}
              onAIExpand={handleAIExpand}
              isStreaming={isStreaming}
              saveState={wvSaveState}
              tagAddRef={tagAddRef}
              chapterAddRef={chapterAddRef}
              chapterSelectOpen={chapterSelectOpen}
              chapterSearch={chapterSearch}
              setChapterSelectOpen={setChapterSelectOpen}
              setChapterSearch={setChapterSearch}
            />
          </div>
        </div>
      )
    }

    if (viewMode === 'grid') {
      return (
        <div className="wp-grid fade-stagger">
          {filtered.map((ws) => (
            <WorldviewCard
              key={ws.id}
              worldview={ws}
              parent={ws.parentId ? worldviews.find((w) => w.id === ws.parentId) || null : null}
              multiSelectIds={multiSelectIds}
              onCardClick={handleCardClick}
              onSelect={handleSelect}
            />
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', color: 'var(--text-dim)', fontSize: 14 }}>
              暂无匹配的世界观设定
            </div>
          )}
        </div>
      )
    }

    const topLevelFiltered = filtered.filter((ws) => !ws.parentId)
    return (
      <div className="wp-tree">
        {topLevelFiltered.map((ws) => (
          <WorldviewTreeNode
            key={ws.id}
            worldview={ws}
            filteredSet={filtered}
            selectedId={selectedId}
            expandedTreeNodes={expandedTreeNodes}
            onSelect={handleSelect}
            onToggleNode={toggleTreeNode}
            getChildren={getChildren}
          />
        ))}
        {topLevelFiltered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)', fontSize: 14 }}>暂无匹配的世界观设定</div>
        )}
      </div>
    )
  }

  if (loading) {
    return <div className="world-page"><div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>加载中...</div></div>
  }

  return (
    <div className="world-page">
      <div className="wp-stats">
        <div className="ws-item">共 <span className="ws-num">{total}</span> 个世界观</div>
        <div className="ws-dot" />
        <div className="ws-item"><span className="ws-num">{topLevel}</span> 个顶级</div>
        <div className="ws-dot" />
        <div className="ws-item"><span className="ws-num">{childCount}</span> 个子条目</div>
        <div className="ws-dot" />
        <div className="ws-item"><span className="ws-num">{unlinked}</span> 条未关联</div>
      </div>

      <div className="wp-toolbar">
        <div className="wp-search">
          <Icon name="search" size={14} />
          <input
            type="text"
            placeholder="搜索世界观..."
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="wp-tag-filter">
          <button className="wp-tag-filter-btn" onClick={() => setTagDropdownOpen(!tagDropdownOpen)}>
            <Icon name="star" size={14} />
            标签筛选
          </button>
          <div className={`wp-tag-dropdown${tagDropdownOpen ? ' open' : ''}`}>
            {tagConfigs.map((tag) => (
              <label key={tag.id}>
                <input
                  type="checkbox"
                  checked={tagFilter.includes(tag.name)}
                  onChange={() => toggleTagFilter(tag.name)}
                />
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: tag.color, flexShrink: 0 }} />
                {tag.name}
              </label>
            ))}
            <div className="wp-tag-dropdown-divider" />
            <label className="wp-tag-manage-btn" onClick={() => { setTagDropdownOpen(false); setTagManagerOpen(true) }}>
              <Icon name="settings" size={12} /> 管理标签
            </label>
          </div>
        </div>
        <div className="wp-view-toggle">
          <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            网格
          </button>
          <button className={viewMode === 'tree' ? 'active' : ''} onClick={() => setViewMode('tree')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            树形
          </button>
        </div>
        <div className="wp-actions">
          <button className="wp-btn wp-btn-create" onClick={() => createWorldview()}>
            <Icon name="plus" size={14} />
            新建
          </button>
        </div>
      </div>

      <div className={`wp-batch-bar${multiSelectIds.length > 0 ? ' visible' : ''}`}>
        <span className="wbb-count">已选 {multiSelectIds.length} 项</span>
        <button className="wbb-btn wbb-btn-tag" onClick={() => setBatchAction('tag')}>
          <Icon name="star" size={12} />批量打标签
        </button>
        <button className="wbb-btn wbb-btn-parent" onClick={() => setBatchAction('parent')}>
          <Icon name="link" size={12} />批量设置父级
        </button>
        <button className="wbb-btn wbb-btn-chapter" onClick={() => setBatchAction('chapter')}>
          <Icon name="book" size={12} />批量关联章节
        </button>
        <button className="wbb-btn wbb-btn-delete" onClick={() => setConfirmDelete({ type: 'batch', ids: multiSelectIds })}>
          <Icon name="trash" size={12} />批量删除
        </button>
        <button className="wbb-btn wbb-btn-cancel" onClick={clearMultiSelect}>取消选择</button>
      </div>

      <div className={`wp-content${transitioning ? ' transitioning' : ''}`}>
        {renderContent()}
      </div>

      {batchAction && (
        <div className="cp-confirm-overlay" onClick={() => setBatchAction(null)}>
          <div className="cn-modal" onClick={(e) => e.stopPropagation()} style={{ width: 400 }}>
            <div className="cn-title">
              {batchAction === 'tag' ? '批量打标签' : batchAction === 'parent' ? '批量设置父级' : '批量关联章节'}
            </div>
            <div className="cn-field">
              {batchAction === 'tag' && (
                <>
                  <label>标签名称</label>
                  <input className="cn-input" value={batchTagInput} onChange={(e) => setBatchTagInput(e.target.value)} placeholder="输入标签名称" autoFocus onKeyDown={(e) => { if (e.key === 'Enter') handleBatchTag() }} />
                </>
              )}
              {batchAction === 'parent' && (
                <>
                  <label>选择父级世界观</label>
                  <select className="cn-input" value={batchParentId} onChange={(e) => setBatchParentId(e.target.value)}>
                    <option value="">-- 选择父级 --</option>
                    {worldviews.filter((w) => !multiSelectIds.includes(w.id)).map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </>
              )}
              {batchAction === 'chapter' && (
                <>
                  <label>选择章节</label>
                  <select className="cn-input" value={batchChapterId} onChange={(e) => setBatchChapterId(e.target.value)}>
                    <option value="">-- 选择章节 --</option>
                    {chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>{ch.title || '未命名章节'}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
            <div className="cn-actions">
              <button className="cn-cancel" onClick={() => setBatchAction(null)}>取消</button>
              <button className="cn-ok" onClick={batchAction === 'tag' ? handleBatchTag : batchAction === 'parent' ? handleBatchParent : handleBatchChapter}>
                应用到 {multiSelectIds.length} 项
              </button>
            </div>
          </div>
        </div>
      )}

      <TagManager
        open={tagManagerOpen}
        onClose={() => setTagManagerOpen(false)}
        onTagsChange={() => loadTagConfigs(useNovelStore.getState().currentNovelId)}
      />

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.type === 'batch' ? `确认删除 ${confirmDelete.ids.length} 个世界观？` : '确认删除该世界观？'}
          description="删除后无法恢复，子条目将变为顶级条目。"
          onConfirm={async () => {
            if (confirmDelete.type === 'batch') await batchDelete(confirmDelete.ids)
            else await deleteWorldview(confirmDelete.ids[0])
            setConfirmDelete(null)
          }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
