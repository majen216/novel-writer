import { useEffect, useState, useRef, useCallback } from 'react'
import { Icon, ConfirmDialog } from '@/components/ui'
import { useCharacterStore, CP_REL_TYPES } from '@/stores/useCharacterStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useChapterStore } from '@/stores/useChapterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useUIStore } from '@/stores/useUIStore'
import { useAIStore } from '@/stores/useAIStore'
import { useNovelStore } from '@/stores/useNovelStore'
import { CharacterCard } from './CharacterCard'
import { CharacterRelGraph } from './CharacterRelGraph'
import { CharacterTagSelect } from './CharacterTagSelect'
import { CharacterRelAddMenu } from './CharacterRelAddMenu'

export function CharacterPage() {
  const characters = useCharacterStore((s) => s.characters)
  const selectedId = useCharacterStore((s) => s.selectedId)
  const searchQuery = useCharacterStore((s) => s.searchQuery)
  const tagFilter = useCharacterStore((s) => s.tagFilter)
  const viewMode = useCharacterStore((s) => s.viewMode)
  const multiSelectIds = useCharacterStore((s) => s.multiSelectIds)
  const loading = useCharacterStore((s) => s.loading)
  const tagSelectTargetId = useCharacterStore((s) => s.tagSelectTargetId)
  const relAddOpenId = useCharacterStore((s) => s.relAddOpenId)
  const drawerWorldId = useCharacterStore((s) => s.drawerWorldId)

  const loadCharacters = useCharacterStore((s) => s.loadCharacters)
  const select = useCharacterStore((s) => s.select)
  const setSearch = useCharacterStore((s) => s.setSearch)
  const toggleTagFilter = useCharacterStore((s) => s.toggleTagFilter)
  const setViewMode = useCharacterStore((s) => s.setViewMode)
  const toggleMultiSelect = useCharacterStore((s) => s.toggleMultiSelect)
  const clearMultiSelect = useCharacterStore((s) => s.clearMultiSelect)
  const setTagSelectTargetId = useCharacterStore((s) => s.setTagSelectTargetId)
  const setRelAddOpenId = useCharacterStore((s) => s.setRelAddOpenId)
  const setDrawerWorldId = useCharacterStore((s) => s.setDrawerWorldId)
  const createCharacter = useCharacterStore((s) => s.createCharacter)
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  const deleteCharacter = useCharacterStore((s) => s.deleteCharacter)
  const batchDelete = useCharacterStore((s) => s.batchDelete)
  const addTag = useCharacterStore((s) => s.addTag)
  const removeTag = useCharacterStore((s) => s.removeTag)
  const addRelationship = useCharacterStore((s) => s.addRelationship)
  const removeRelationship = useCharacterStore((s) => s.removeRelationship)
  const backToList = useCharacterStore((s) => s.backToList)

  const worldviews = useWorldviewStore((s) => s.worldviews)
  const tagConfigs = useWorldviewStore((s) => s.tagConfigs)
  const updateWorldview = useWorldviewStore((s) => s.updateWorldview)
  const createWorldview = useWorldviewStore((s) => s.createWorldview)

  const chapters = useChapterStore((s) => s.chapters)
  const plots = usePlotStore((s) => s.plots)
  const navigate = useUIStore((s) => s.navigate)
  const executeCommand = useAIStore((s) => s.executeCommand)
  const isStreaming = useAIStore((s) => s.isStreaming)

  const [tagDropdownOpen, setTagDropdownOpen] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [drawerName, setDrawerName] = useState('')
  const [drawerDesc, setDrawerDesc] = useState('')
  const [relAddType, setRelAddType] = useState(CP_REL_TYPES[0])
  const [relAddTarget, setRelAddTarget] = useState('')
  const [relAddDesc, setRelAddDesc] = useState('')
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [editName, setEditName] = useState('')
  const [editAlias, setEditAlias] = useState('')
  const [editAffiliation, setEditAffiliation] = useState('')
  const [editRealm, setEditRealm] = useState('')
  const [editStatus, setEditStatus] = useState<string>('active')
  const [editAppearance, setEditAppearance] = useState('')
  const [editPersonality, setEditPersonality] = useState('')
  const [editBackground, setEditBackground] = useState('')
  const [editFirstChapter, setEditFirstChapter] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'single' | 'batch'; ids: string[] } | null>(null)

  const tagFilterRef = useRef<HTMLDivElement>(null)
  const relAddBtnRef = useRef<HTMLButtonElement>(null)
  const [relAddPos, setRelAddPos] = useState({ top: 0, left: 0 })

  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const novelLoading = useNovelStore((s) => s.loading)

  useEffect(() => {
    if (!novelLoading && currentNovelId) {
      loadCharacters(currentNovelId)
    }
  }, [novelLoading, currentNovelId, loadCharacters])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tagFilterRef.current && !tagFilterRef.current.contains(e.target as Node)) {
        setTagDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (selectedChar) {
      setEditName(selectedChar.name)
      setEditAlias(selectedChar.alias || '')
      setEditAffiliation(selectedChar.affiliation || '')
      setEditRealm(selectedChar.realm || '')
      setEditStatus(selectedChar.status)
      setEditAppearance(selectedChar.appearance || '')
      setEditPersonality(selectedChar.personality || '')
      setEditBackground(selectedChar.background || '')
      setEditFirstChapter(selectedChar.firstAppearChapterId || '')
    }
  }, [selectedId])

  const getFilteredData = useCallback(() => {
    const q = searchQuery.trim().toLowerCase()
    return characters.filter((ch) => {
      if (q) {
        const nameMatch = ch.name.toLowerCase().includes(q)
        const aliasMatch = (ch.alias || '').toLowerCase().includes(q)
        const bgMatch = (ch.background || '').toLowerCase().includes(q)
        if (!nameMatch && !aliasMatch && !bgMatch) return false
      }
      if (tagFilter.length > 0) {
        const hasAll = tagFilter.every((ft) =>
          ch.tags?.some((t) => t.name === ft)
        )
        if (!hasAll) return false
      }
      return true
    })
  }, [characters, searchQuery, tagFilter])

  const filtered = getFilteredData()

  const total = characters.length
  const activeCount = characters.filter((ch) => ch.status === 'active').length
  const linkedCount = characters.filter((ch) => ch.relationships && ch.relationships.length > 0).length

  const selectedChar = selectedId ? characters.find((c) => c.id === selectedId) : null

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
    if (!selectedChar) return
    setSaveState('saving')
    await updateCharacter(selectedChar.id, {
      name: editName.trim() || selectedChar.name,
      alias: editAlias.trim(),
      affiliation: editAffiliation.trim(),
      realm: editRealm.trim(),
      status: editStatus,
      appearance: editAppearance.trim(),
      personality: editPersonality.trim(),
      background: editBackground.trim(),
      firstAppearChapterId: editFirstChapter || null,
    })
    setSaveState('saved')
    setTimeout(() => setSaveState('idle'), 1500)
  }

  const handleAIExpand = async () => {
    if (!selectedChar || isStreaming) return
    try {
      await executeCommand('expand', {
        selectedText: `姓名：${editName}\n别名：${editAlias}\n性格：${editPersonality}\n背景：${editBackground}\n外貌：${editAppearance}`,
        characters: [selectedChar],
        worldviews: worldviews.filter((w) => selectedChar.tags?.some((t) => t.type === 'worldview' && t.worldId === w.id)),
      })
      if (!useUIStore.getState().aiPanelOpen) useUIStore.getState().toggleAIPanel()
    } catch (err) {
      console.error('AI expand failed:', err)
    }
  }

  const handleDelete = (id: string) => {
    setConfirmDelete({ type: 'single', ids: [id] })
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    if (confirmDelete.type === 'batch') {
      await batchDelete(confirmDelete.ids)
    } else {
      await deleteCharacter(confirmDelete.ids[0])
    }
    setConfirmDelete(null)
  }

  const handleOpenDrawer = (worldId: string) => {
    const ws = worldviews.find((w) => w.id === worldId)
    if (!ws) return
    setDrawerName(ws.name)
    setDrawerDesc(ws.description || '')
    setDrawerWorldId(worldId)
  }

  const handleCloseDrawer = () => {
    setDrawerWorldId(null)
  }

  const handleSaveDrawer = async () => {
    if (!drawerWorldId) return
    await updateWorldview(drawerWorldId, {
      name: drawerName.trim(),
      description: drawerDesc.trim(),
    })
    handleCloseDrawer()
  }

  const handleJumpToWorldview = () => {
    const worldId = drawerWorldId
    handleCloseDrawer()
    navigate('worldview')
    if (worldId) {
      setTimeout(() => {
        useWorldviewStore.getState().select(worldId)
      }, 100)
    }
  }

  const handleOpenTagSelect = (chId: string) => {
    setTagSelectTargetId(chId)
  }

  const handleCloseTagSelect = () => {
    setTagSelectTargetId(null)
  }

  const handleAddPresetTag = async (tagName: string) => {
    if (!tagSelectTargetId) return
    const ch = characters.find((c) => c.id === tagSelectTargetId)
    if (!ch) return
    const exists = ch.tags?.some((t) => t.name === tagName && t.type === 'preset')
    if (!exists) {
      await addTag(tagSelectTargetId, { name: tagName, type: 'preset' })
    }
    handleCloseTagSelect()
  }

  const handleAddWorldviewTag = async (worldId: string, worldName: string) => {
    if (!tagSelectTargetId) return
    const ch = characters.find((c) => c.id === tagSelectTargetId)
    if (!ch) return
    const exists = ch.tags?.some((t) => t.type === 'worldview' && t.worldId === worldId)
    if (!exists) {
      await addTag(tagSelectTargetId, { name: worldName, type: 'worldview', worldId })
    }
    handleCloseTagSelect()
  }

  const handleAddCustomTag = async (input: string, createWv: boolean, wvName: string, wvDesc: string, wvParent: string) => {
    if (!tagSelectTargetId || !input.trim()) return
    if (createWv) {
      const wv = await createWorldview({
        name: wvName.trim() || input.trim(),
        description: wvDesc.trim(),
        parentId: wvParent || null,
      })
      await addTag(tagSelectTargetId, {
        name: wv.name,
        type: 'worldview',
        worldId: wv.id,
      })
    } else {
      await addTag(tagSelectTargetId, { name: input.trim(), type: 'custom' })
    }
    handleCloseTagSelect()
  }

  const handleConfirmAddRelationship = async (chId: string) => {
    if (!relAddTarget) return
    await addRelationship(chId, {
      targetId: relAddTarget,
      type: relAddType,
      description: relAddDesc.trim(),
    })
    setRelAddType(CP_REL_TYPES[0])
    setRelAddTarget('')
    setRelAddDesc('')
  }

  const handleCancelAddRelationship = () => {
    setRelAddOpenId(null)
    setRelAddType(CP_REL_TYPES[0])
    setRelAddTarget('')
    setRelAddDesc('')
  }

  const renderSplitListCard = (ch: typeof characters[0]) => {
    const isActive = ch.id === selectedId
    return (
      <div
        key={ch.id}
        className={`cpsl-card${isActive ? ' active' : ''}`}
        onClick={() => handleSelect(ch.id)}
      >
        <div className="cpsl-name">{ch.name}</div>
        {ch.alias && <div className="cpsl-alias">{ch.alias}</div>}
        <div className="cpsl-tags">
          {ch.tags?.map((t, i) => (
            <span key={i} className={`cpsl-tag cpsl-tag-${t.type}`}>
              {t.name}
            </span>
          ))}
        </div>
      </div>
    )
  }

  const renderEditPanel = () => {
    if (!selectedChar) {
      return (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>
          请选择一个角色
        </div>
      )
    }

    return (
      <>
        <button className="cp-back-btn" onClick={handleBackToList} title="返回列表">
          <Icon name="arrow-left" size={16} />
        </button>

        <div className="cp-edit-row">
          <div className="cp-edit-section">
            <div className="cp-edit-label">姓名</div>
            <input className="cp-edit-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
          </div>
          <div className="cp-edit-section">
            <div className="cp-edit-label">别名</div>
            <input className="cp-edit-input" value={editAlias} onChange={(e) => setEditAlias(e.target.value)} />
          </div>
        </div>

        <div className="cp-edit-row">
          <div className="cp-edit-section">
            <div className="cp-edit-label">所属势力</div>
            <input className="cp-edit-input" value={editAffiliation} onChange={(e) => setEditAffiliation(e.target.value)} />
          </div>
          <div className="cp-edit-section">
            <div className="cp-edit-label">修为境界</div>
            <input className="cp-edit-input" value={editRealm} onChange={(e) => setEditRealm(e.target.value)} />
          </div>
          <div className="cp-edit-section narrow">
            <div className="cp-edit-label">状态</div>
            <select className="cp-edit-select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
              <option value="active">活跃</option>
              <option value="left">离开</option>
              <option value="dead">死亡</option>
              <option value="upcoming">未出场</option>
            </select>
          </div>
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">标签</div>
          <div className="cp-tag-chips">
            {selectedChar.tags?.map((t, idx) => (
              <span key={idx} className={`cp-tag-chip cp-tc-${t.type}`}>
                {t.name}
                {t.type === 'worldview' && t.worldId && (
                  <span
                    className="cptc-wv-link"
                    onClick={() => handleOpenDrawer(t.worldId!)}
                    title="编辑世界观"
                  >
                    ↗
                  </span>
                )}
                <span className="cptc-remove" onClick={() => removeTag(selectedChar.id, idx)}>
                  ×
                </span>
              </span>
            ))}
            <button
              className="cp-tag-add-btn"
              onClick={() => handleOpenTagSelect(selectedChar.id)}
            >
              + 添加标签
            </button>
          </div>
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">外貌特征</div>
          <textarea className="cp-edit-textarea" value={editAppearance} onChange={(e) => setEditAppearance(e.target.value)} />
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">性格</div>
          <textarea className="cp-edit-textarea" value={editPersonality} onChange={(e) => setEditPersonality(e.target.value)} />
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">背景故事</div>
          <textarea className="cp-edit-textarea" value={editBackground} onChange={(e) => setEditBackground(e.target.value)} />
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">首次出场章节</div>
          <select className="cp-edit-select" value={editFirstChapter} onChange={(e) => setEditFirstChapter(e.target.value)}>
            <option value="">未设置</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                CH.{String(chapters.indexOf(ch) + 1).padStart(2, '0')} {ch.title}
              </option>
            ))}
          </select>
        </div>

        <div className="cp-edit-section">
          <div className="cp-edit-label">关系网络</div>
          <div className="cp-rel-chips">
            {selectedChar.relationships?.map((rel, idx) => {
              const target = characters.find((c) => c.id === rel.targetId)
              const targetName = target ? target.name : rel.targetId
              return (
                <div key={idx} className="cp-rel-chip">
                  <span className="cprc-type">{rel.type}</span>
                  <span
                    className="cprc-target"
                    onClick={() => handleSelect(rel.targetId)}
                    style={{ cursor: 'pointer' }}
                  >
                    {targetName}
                  </span>
                  <span className="cprc-desc">{rel.description || ''}</span>
                  <span
                    className="cprc-remove"
                    onClick={() => removeRelationship(selectedChar.id, idx)}
                  >
                    ×
                  </span>
                </div>
              )
            })}
            {relAddOpenId === selectedChar.id ? null : (
              <button
                ref={relAddBtnRef}
                className="cp-rel-add-btn"
                onClick={() => {
                  if (relAddBtnRef.current) {
                    const rect = relAddBtnRef.current.getBoundingClientRect()
                    setRelAddPos({ top: rect.bottom + 6, left: rect.left })
                  }
                  setRelAddOpenId(selectedChar.id)
                }}
              >
                + 添加关系
              </button>
            )}
          </div>
        </div>

        {(() => {
          const linkedPlots = plots.filter((p) => p.linkedCharacterIds.includes(selectedChar.id))
          return linkedPlots.length > 0 ? (
            <div className="cp-edit-section">
              <div className="cp-edit-label">关联剧情</div>
              <div className="cp-tag-chips">
                {linkedPlots.map((p) => (
                  <span key={p.id} className="cp-tag-chip cp-tc-custom" style={{ cursor: 'default' }}>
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

        <div className="cp-edit-actions">
          <button className={`cpe-btn cpe-btn-save${saveState === 'saving' ? ' saving' : ''}${saveState === 'saved' ? ' saved' : ''}`} onClick={handleSave}>
            <Icon name={saveState === 'saved' ? 'check' : 'save'} size={14} />
            {saveState === 'saved' ? '已保存' : '保存'}
          </button>
          <button className="cpe-btn cpe-btn-delete" onClick={() => handleDelete(selectedChar.id)}>
            <Icon name="trash" size={14} />删除
          </button>
          <button className={`cpe-btn cpe-btn-ai${isStreaming ? ' ai-loading' : ''}`} onClick={handleAIExpand} disabled={isStreaming} title="AI将根据角色设定展开更详细的角色描写">
            <Icon name="zap" size={14} />{isStreaming ? 'AI展开中...' : 'AI展开角色'}
          </button>
        </div>
      </>
    )
  }

  const renderContent = () => {
    if (selectedId && selectedChar) {
      return (
        <div className="cp-split">
          <div className="cp-split-list">
            {viewMode === 'grid' && filtered.map((ch) => renderSplitListCard(ch))}
          </div>
          <div className="cp-edit-panel" key={selectedId}>{renderEditPanel()}</div>
        </div>
      )
    }

    if (viewMode === 'grid') {
      return (
        <div className="cp-grid fade-stagger">
          {filtered.map((ch) => (
            <CharacterCard
              key={ch.id}
              character={ch}
              multiSelectIds={multiSelectIds}
              onCardClick={handleCardClick}
              onOpenDrawer={handleOpenDrawer}
              onSelect={handleSelect}
            />
          ))}
          {filtered.length === 0 && (
            <div
              style={{
                gridColumn: '1/-1',
                textAlign: 'center',
                padding: '60px 20px',
                color: 'var(--text-dim)',
              }}
            >
              暂无匹配的角色
            </div>
          )}
        </div>
      )
    }

    return (
      <CharacterRelGraph
        filteredWithRels={filtered.filter((ch) => ch.relationships && ch.relationships.length > 0)}
        allCharacters={characters}
        onSelect={handleSelect}
        setViewMode={setViewMode}
      />
    )
  }

  if (loading) {
    return (
      <div className="character-page">
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-dim)' }}>加载中...</div>
      </div>
    )
  }

  const tagSelectChar = tagSelectTargetId
    ? characters.find((c) => c.id === tagSelectTargetId)
    : null

  return (
    <div className="character-page">
      <div className="cp-stats">
        <div className="cs-item">
          共 <span className="cs-num">{total}</span> 个角色
        </div>
        <div className="cs-dot" />
        <div className="cs-item">
          <span className="cs-num">{activeCount}</span> 个活跃
        </div>
        <div className="cs-dot" />
        <div className="cs-item">
          <span className="cs-num">{linkedCount}</span> 个有关联
        </div>
      </div>

      <div className="cp-toolbar">
        <div className="cp-search">
          <Icon name="search" size={14} />
          <input
            type="text"
            placeholder="搜索角色..."
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="cp-tag-filter" ref={tagFilterRef}>
          <button
            className="cp-tag-filter-btn"
            onClick={() => setTagDropdownOpen(!tagDropdownOpen)}
          >
            <Icon name="star" size={14} />
            标签筛选
          </button>
          <div className={`cp-tag-dropdown${tagDropdownOpen ? ' open' : ''}`}>
            {tagConfigs.filter((t) => t.group === '身份' || t.group === '阵营').map((tc) => (
              <label key={tc.id}>
                <input
                  type="checkbox"
                  checked={tagFilter.includes(tc.name)}
                  onChange={() => toggleTagFilter(tc.name)}
                />
                {tc.name}
              </label>
            ))}
          </div>
        </div>
        <div className="cp-view-toggle">
          <button
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            网格
          </button>
          <button
            className={viewMode === 'relgraph' ? 'active' : ''}
            onClick={() => setViewMode('relgraph')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6" cy="6" r="2.5" />
              <circle cx="18" cy="6" r="2.5" />
              <circle cx="12" cy="16" r="2.5" />
              <line x1="8" y1="7.5" x2="10" y2="14" />
              <line x1="16" y1="7.5" x2="14" y2="14" />
            </svg>
            关系图
          </button>
        </div>
        <div className="cp-actions">
          <button className="cp-btn cp-btn-create" onClick={() => createCharacter()}>
            <Icon name="plus" size={14} />
            新建
          </button>
        </div>
      </div>

      <div className={`cp-batch-bar${multiSelectIds.length > 0 ? ' visible' : ''}`}>
        <span className="cbb-count">已选 {multiSelectIds.length} 项</span>
        <button className="cbb-btn cbb-btn-delete" onClick={() => setConfirmDelete({ type: 'batch', ids: multiSelectIds })}>
          <Icon name="trash" size={12} />
          批量删除
        </button>
        <button className="cbb-btn cbb-btn-cancel" onClick={clearMultiSelect}>
          取消选择
        </button>
      </div>

      <div className={`cp-content${transitioning ? ' transitioning' : ''}`}>
        {renderContent()}
      </div>

      <div
        className={`cp-drawer-overlay${drawerWorldId ? ' open' : ''}`}
        onClick={handleCloseDrawer}
      >
        <div className="cp-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="cp-drawer-header">
            <span>快捷编辑世界观</span>
            <button onClick={handleCloseDrawer}>
              <Icon name="x" size={14} />
            </button>
          </div>
          <div className="cp-drawer-body">
            <div className="cp-edit-section">
              <div className="cp-edit-label">名称</div>
              <input
                className="cp-edit-input"
                value={drawerName}
                onChange={(e) => setDrawerName(e.target.value)}
              />
            </div>
            <div className="cp-edit-section">
              <div className="cp-edit-label">描述</div>
              <textarea
                className="cp-edit-textarea"
                value={drawerDesc}
                onChange={(e) => setDrawerDesc(e.target.value)}
              />
            </div>
          </div>
          <div className="cp-drawer-footer">
            <button className="cp-df-cancel" onClick={handleCloseDrawer}>
              取消
            </button>
            <button className="cp-df-save" onClick={handleSaveDrawer}>
              保存
            </button>
            <button className="cp-df-jump" onClick={handleJumpToWorldview}>
              跳转完整编辑
            </button>
          </div>
        </div>
      </div>

      <CharacterRelAddMenu
        relAddOpenId={relAddOpenId}
        characters={characters}
        relAddType={relAddType}
        relAddTarget={relAddTarget}
        relAddDesc={relAddDesc}
        relAddPos={relAddPos}
        onSetRelAddType={setRelAddType}
        onSetRelAddTarget={setRelAddTarget}
        onSetRelAddDesc={setRelAddDesc}
        onConfirm={handleConfirmAddRelationship}
        onCancel={handleCancelAddRelationship}
      />

      <CharacterTagSelect
        tagSelectTargetId={tagSelectTargetId}
        tagSelectChar={tagSelectChar}
        worldviews={worldviews}
        characterTags={tagConfigs.filter((t) => t.group === '身份' || t.group === '阵营')}
        onAddPresetTag={handleAddPresetTag}
        onAddWorldviewTag={handleAddWorldviewTag}
        onAddCustomTag={handleAddCustomTag}
        onClose={handleCloseTagSelect}
      />

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.type === 'batch' ? `确认删除 ${confirmDelete.ids.length} 个角色？` : '确认删除该角色？'}
          description="删除后无法恢复，相关关系也将被清除。"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}
