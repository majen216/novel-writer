import { useEffect, useState, useRef, useCallback } from 'react'
import { usePlotStore } from '@/stores/usePlotStore'
import { useChapterStore } from '@/stores/useChapterStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { type PlotPoint, PP_TYPE_MAP, PP_STATUS_MAP } from '@/types/plot'
import { Icon, ConfirmDialog } from '@/components/ui'
import { useAIStore } from '@/stores/useAIStore'
import { useUIStore } from '@/stores/useUIStore'
import { useNovelStore } from '@/stores/useNovelStore'
import { PlotTimelineNode } from './PlotTimelineNode'
import { PlotEditPanel } from './PlotEditPanel'

export function PlotPage() {
  const plots = usePlotStore((s) => s.plots)
  const selectedId = usePlotStore((s) => s.selectedId)
  const searchQuery = usePlotStore((s) => s.searchQuery)
  const typeFilter = usePlotStore((s) => s.typeFilter)
  const statusFilter = usePlotStore((s) => s.statusFilter)
  const characterFilter = usePlotStore((s) => s.characterFilter)
  const loading = usePlotStore((s) => s.loading)

  const loadPlots = usePlotStore((s) => s.loadPlots)
  const select = usePlotStore((s) => s.select)
  const setSearch = usePlotStore((s) => s.setSearch)
  const setTypeFilter = usePlotStore((s) => s.setTypeFilter)
  const setStatusFilter = usePlotStore((s) => s.setStatusFilter)
  const setCharacterFilter = usePlotStore((s) => s.setCharacterFilter)
  const createPlot = usePlotStore((s) => s.createPlot)
  const updatePlot = usePlotStore((s) => s.updatePlot)
  const deletePlot = usePlotStore((s) => s.deletePlot)
  const addTag = usePlotStore((s) => s.addTag)
  const removeTag = usePlotStore((s) => s.removeTag)
  const addCharacterLink = usePlotStore((s) => s.addCharacterLink)
  const removeCharacterLink = usePlotStore((s) => s.removeCharacterLink)
  const addWorldLink = usePlotStore((s) => s.addWorldLink)
  const removeWorldLink = usePlotStore((s) => s.removeWorldLink)

  const chapters = useChapterStore((s) => s.chapters)
  const characters = useCharacterStore((s) => s.characters)
  const worldviews = useWorldviewStore((s) => s.worldviews)
  const tagConfigs = useWorldviewStore((s) => s.tagConfigs)
  const executeCommand = useAIStore((s) => s.executeCommand)
  const isStreaming = useAIStore((s) => s.isStreaming)

  const [tagAddOpenId, setTagAddOpenId] = useState<string | null>(null)
  const [tagCustomInput, setTagCustomInput] = useState('')
  const [charAddOpenId, setCharAddOpenId] = useState<string | null>(null)
  const [worldAddOpenId, setWorldAddOpenId] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [outlineOpen, setOutlineOpen] = useState(false)

  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState<string>('main')
  const [editParentId, setEditParentId] = useState('')
  const [editStatus, setEditStatus] = useState<string>('planned')
  const [editTimeLabel, setEditTimeLabel] = useState('')
  const [editChapterId, setEditChapterId] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editDetail, setEditDetail] = useState('')
  const [editForeshadowId, setEditForeshadowId] = useState('')
  const [editForeshadowStatus, setEditForeshadowStatus] = useState<string>('none')

  const tagAddRef = useRef<HTMLButtonElement>(null)

  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const novelLoading = useNovelStore((s) => s.loading)

  useEffect(() => {
    if (!novelLoading && currentNovelId) {
      loadPlots(currentNovelId)
    }
  }, [novelLoading, currentNovelId, loadPlots])

  useEffect(() => {
    if (selectedPlot) {
      setEditName(selectedPlot.name)
      setEditType(selectedPlot.type)
      setEditParentId(selectedPlot.parentId || '')
      setEditStatus(selectedPlot.status)
      setEditTimeLabel(selectedPlot.timeLabel || '')
      setEditChapterId(selectedPlot.chapterId || '')
      setEditDescription(selectedPlot.description || '')
      setEditDetail(selectedPlot.detail || '')
      setEditForeshadowId(selectedPlot.foreshadowId || '')
      setEditForeshadowStatus(selectedPlot.foreshadowStatus || 'none')
    }
  }, [selectedId])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tagAddRef.current && !tagAddRef.current.contains(e.target as Node)) {
        setTagAddOpenId(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const getFilteredData = useCallback(() => {
    const q = searchQuery.trim().toLowerCase()
    return plots.filter((p) => {
      if (q) {
        const nameMatch = p.name.toLowerCase().includes(q)
        const descMatch = p.description.toLowerCase().includes(q)
        if (!nameMatch && !descMatch) return false
      }
      if (typeFilter && p.type !== typeFilter) return false
      if (statusFilter && p.status !== statusFilter) return false
      if (characterFilter) {
        if (!p.linkedCharacterIds.includes(characterFilter)) return false
      }
      return true
    })
  }, [plots, searchQuery, typeFilter, statusFilter, characterFilter])

  const filtered = getFilteredData()

  const totalCount = plots.length
  const mainCount = plots.filter((p) => p.type === 'main').length
  const subCount = plots.filter((p) => p.type === 'sub').length
  const foreshadowTotal = plots.filter((p) => p.foreshadowStatus !== 'none').length
  const foreshadowResolved = plots.filter((p) => p.foreshadowStatus === 'resolved').length
  const foreshadowPlanted = plots.filter((p) => p.foreshadowStatus === 'planted').length

  const selectedPlot = selectedId ? plots.find((p) => p.id === selectedId) : null

  const mainPlots = filtered
    .filter((p) => p.type === 'main' && !p.parentId)
    .sort((a, b) => a.order - b.order)

  const getSubPlots = (parentId: string) =>
    filtered
      .filter((p) => p.parentId === parentId)
      .sort((a, b) => a.order - b.order)

  const handleSelect = (id: string) => {
    select(id)
  }

  const handleSave = async () => {
    if (!selectedPlot) return
    setSaveState('saving')
    await updatePlot(selectedPlot.id, {
      name: editName.trim() || selectedPlot.name,
      type: editType,
      parentId: editParentId || null,
      status: editStatus,
      timeLabel: editTimeLabel.trim(),
      chapterId: editChapterId || null,
      description: editDescription.trim(),
      detail: editDetail.trim(),
      foreshadowId: editForeshadowId || null,
      foreshadowStatus: editForeshadowStatus as PlotPoint['foreshadowStatus'],
    })
    setSaveState('saved')
    setTimeout(() => setSaveState('idle'), 1500)
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    await deletePlot(confirmDelete)
    setConfirmDelete(null)
  }

  const handleAIExpand = async () => {
    if (!selectedPlot || isStreaming) return
    try {
      await executeCommand('expand', {
        selectedText: `${editName}：${editDescription || ''}\n${editDetail || ''}`,
        plots: [selectedPlot],
        characters: characters.filter((c) => selectedPlot.linkedCharacterIds.includes(c.id)),
        worldviews: worldviews.filter((w) => selectedPlot.linkedWorldIds.includes(w.id)),
      })
      if (!useUIStore.getState().aiPanelOpen) useUIStore.getState().toggleAIPanel()
    } catch (err) {
      console.error('AI expand failed:', err)
    }
  }

  const handleAddPresetTag = async (plotId: string, tagName: string) => {
    await addTag(plotId, tagName)
    setTagAddOpenId(null)
  }

  const handleAddCustomTag = async (plotId: string) => {
    if (!tagCustomInput.trim()) return
    await addTag(plotId, tagCustomInput.trim())
    setTagCustomInput('')
    setTagAddOpenId(null)
  }

  const handleAddCharacter = async (plotId: string, charId: string) => {
    await addCharacterLink(plotId, charId)
    setCharAddOpenId(null)
  }

  const handleAddWorld = async (plotId: string, worldId: string) => {
    await addWorldLink(plotId, worldId)
    setWorldAddOpenId(null)
  }

  const generateOutline = (): string => {
    const buildLevel = (parentId: string | null, indent: string): string[] => {
      const items = plots
        .filter((p) => p.parentId === parentId)
        .sort((a, b) => a.order - b.order)
      const lines: string[] = []
      for (const item of items) {
        const foreshadowMark = item.foreshadowStatus === 'planted' ? ' ⚡' : item.foreshadowStatus === 'resolved' ? ' ⚡✓' : ''
        const typeMark = item.type === 'sub' ? '[支线] ' : ''
        const statusMark = item.status === 'completed' ? '✓ ' : item.status === 'writing' ? '✎ ' : '○ '
        lines.push(`${indent}${statusMark}${typeMark}${item.name}${foreshadowMark}`)
        if (item.description) {
          lines.push(`${indent}  ${item.description}`)
        }
        const subLines = buildLevel(item.id, indent + '  ')
        lines.push(...subLines)
      }
      return lines
    }
    return buildLevel(null, '').join('\n')
  }

  const handleCopyOutline = () => {
    const text = generateOutline()
    navigator.clipboard.writeText(text)
  }

  const renderTimeline = () => {
    if (mainPlots.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>
          暂无剧情数据，点击"新建"添加
        </div>
      )
    }
    return (
      <div className="pp-timeline">
        <div className="pp-tl-main">
          {mainPlots.map((p) => (
            <PlotTimelineNode
              key={p.id}
              plot={p}
              subPlots={getSubPlots(p.id)}
              chapters={chapters}
              characters={characters}
              characterFilter={characterFilter}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>
    )
  }

  const renderSplitList = () => {
    const listItems = filtered.sort((a, b) => a.order - b.order)
    return (
      <div className="pp-split-list">
        {listItems.map((p) => {
          const isActive = p.id === selectedId
          const typeInfo = PP_TYPE_MAP[p.type]
          return (
            <div
              key={p.id}
              className={`ppsl-card${isActive ? ' active' : ''}`}
              onClick={() => handleSelect(p.id)}
            >
              <div className="ppsl-name">
                <span className={`ppsl-type-dot ppsl-type-${p.type}`} />
                {p.name}
              </div>
              <div className="ppsl-meta">
                <span style={{ color: typeInfo.color }}>{typeInfo.label}</span>
                <span style={{ color: PP_STATUS_MAP[p.status].color }}>{PP_STATUS_MAP[p.status].label}</span>
              </div>
            </div>
          )
        })}
        {listItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>
            暂无匹配
          </div>
        )}
      </div>
    )
  }

  const renderContent = () => {
    if (selectedId && selectedPlot) {
      return (
        <div className="pp-split">
          {renderSplitList()}
          <div className="pp-edit-panel" key={selectedId}>
            <PlotEditPanel
              selectedPlot={selectedPlot}
              editName={editName}
              setEditName={setEditName}
              editType={editType}
              setEditType={setEditType}
              editParentId={editParentId}
              setEditParentId={setEditParentId}
              editStatus={editStatus}
              setEditStatus={setEditStatus}
              editTimeLabel={editTimeLabel}
              setEditTimeLabel={setEditTimeLabel}
              editChapterId={editChapterId}
              setEditChapterId={setEditChapterId}
              editDescription={editDescription}
              setEditDescription={setEditDescription}
              editDetail={editDetail}
              setEditDetail={setEditDetail}
              editForeshadowId={editForeshadowId}
              setEditForeshadowId={setEditForeshadowId}
              editForeshadowStatus={editForeshadowStatus}
              setEditForeshadowStatus={setEditForeshadowStatus}
              chapters={chapters}
              characters={characters}
              worldviews={worldviews}
              plots={plots}
              tagAddOpenId={tagAddOpenId}
              setTagAddOpenId={setTagAddOpenId}
              tagCustomInput={tagCustomInput}
              setTagCustomInput={setTagCustomInput}
              charAddOpenId={charAddOpenId}
              setCharAddOpenId={setCharAddOpenId}
              worldAddOpenId={worldAddOpenId}
              setWorldAddOpenId={setWorldAddOpenId}
              saveState={saveState}
              isStreaming={isStreaming}
              onSave={handleSave}
              onAIExpand={handleAIExpand}
              onAddPresetTag={handleAddPresetTag}
              onAddCustomTag={handleAddCustomTag}
              onAddCharacter={handleAddCharacter}
              onAddWorld={handleAddWorld}
              onRemoveTag={removeTag}
              onRemoveCharacterLink={removeCharacterLink}
              onRemoveWorldLink={removeWorldLink}
              onBack={() => select(null)}
              onConfirmDelete={setConfirmDelete}
              tagAddRef={tagAddRef}
              plotTags={tagConfigs.filter((t) => t.group === '类型')}
            />
          </div>
        </div>
      )
    }

    return renderTimeline()
  }

  if (loading) {
    return (
      <div className="plot-page">
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>加载中...</div>
      </div>
    )
  }

  return (
    <div className="plot-page">
      <div className="pp-stats">
        <div className="ps-item">
          共 <span className="ps-num">{totalCount}</span> 个剧情
        </div>
        <div className="ps-dot" />
        <div className="ps-item">
          <span className="ps-num">{mainCount}</span> 个主线
        </div>
        <div className="ps-dot" />
        <div className="ps-item">
          <span className="ps-num">{subCount}</span> 个支线
        </div>
        <div className="ps-dot" />
        <div className="ps-item">
          <span className="ps-num">{foreshadowTotal}</span>个伏笔 {foreshadowResolved}已揭晓 {foreshadowPlanted}未回收
        </div>
      </div>

      <div className="pp-toolbar">
        <div className="pp-search">
          <Icon name="search" size={14} />
          <input
            type="text"
            placeholder="搜索剧情..."
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="pp-filter-group">
          <select
            className="pp-edit-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as '' | 'main' | 'sub')}
          >
            <option value="">全部类型</option>
            <option value="main">主线</option>
            <option value="sub">支线</option>
          </select>
          <select
            className="pp-edit-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | 'planned' | 'writing' | 'completed')}
          >
            <option value="">全部状态</option>
            <option value="planned">计划中</option>
            <option value="writing">写作中</option>
            <option value="completed">已完成</option>
          </select>
        </div>
        <div className="pp-char-selector active">
          <select
            className="pp-edit-select"
            value={characterFilter}
            onChange={(e) => setCharacterFilter(e.target.value)}
          >
            <option value="">全部角色</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="pp-actions">
          <button className="pp-btn pp-btn-create" onClick={() => createPlot()}>
            <Icon name="plus" size={14} />
            新建
          </button>
          <button className="pp-btn pp-btn-export" onClick={() => setOutlineOpen(true)}>
            <Icon name="copy" size={14} />
            导出大纲
          </button>
        </div>
      </div>

      <div className="pp-content">
        {renderContent()}
      </div>

      {outlineOpen && (
        <div className="pp-outline-overlay open" onClick={() => setOutlineOpen(false)}>
          <div className="pp-outline-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="po-header">
              <span className="po-title">导出大纲</span>
              <button className="po-close" onClick={() => setOutlineOpen(false)}>
                <Icon name="x" size={14} />
              </button>
            </div>
            <div className="po-body">
              <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.6 }}>
                {generateOutline()}
              </pre>
            </div>
            <div className="po-footer">
              <button className="po-btn po-btn-copy" onClick={handleCopyOutline}>
                <Icon name="copy" size={14} />
                复制到剪贴板
              </button>
              <button className="po-btn po-btn-close" onClick={() => setOutlineOpen(false)}>
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="确认删除该剧情点？"
          description="删除后无法恢复，子节点将变为顶级节点。"
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
