import { useState } from 'react'
import { Icon } from '@/components/ui'
import { useUIStore } from '@/stores/useUIStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { useChapterStore } from '@/stores/useChapterStore'
import { usePlotStore } from '@/stores/usePlotStore'

const tabs = [
  { key: 'worldview' as const, label: '世界观', icon: 'globe', type: 'world' },
  { key: 'character' as const, label: '角色', icon: 'user', type: 'character' },
  { key: 'plot' as const, label: '剧情', icon: 'activity', type: 'plot' },
]

export function RightPanel() {
  const rightPanelTab = useUIStore((s) => s.rightPanelTab)
  const setRightPanelTab = useUIStore((s) => s.setRightPanelTab)
  const [search, setSearch] = useState('')

  const worldviews = useWorldviewStore((s) => s.worldviews)
  const addChapterLink = useWorldviewStore((s) => s.addChapterLink)
  const removeChapterLink = useWorldviewStore((s) => s.removeChapterLink)
  const createWorldview = useWorldviewStore((s) => s.createWorldview)

  const characters = useCharacterStore((s) => s.characters)
  const addChapterLinkChar = useCharacterStore((s) => s.addChapterLink)
  const removeChapterLinkChar = useCharacterStore((s) => s.removeChapterLink)
  const createCharacter = useCharacterStore((s) => s.createCharacter)

  const plots = usePlotStore((s) => s.plots)
  const addPlotChapterLink = usePlotStore((s) => s.addChapterLink)
  const removePlotChapterLink = usePlotStore((s) => s.removeChapterLink)
  const createPlot = usePlotStore((s) => s.createPlot)

  const currentId = useChapterStore((s) => s.currentId)

  const currentTab = tabs.find((t) => t.key === rightPanelTab)!
  const typeClass = currentTab.type

  const getWorldviewItems = () => {
    const q = search.trim().toLowerCase()
    return worldviews.filter((ws) => {
      if (!q) return true
      return ws.name.toLowerCase().includes(q) || (ws.description || '').toLowerCase().includes(q)
    }).map((ws) => ({
      id: ws.id,
      name: ws.name,
      desc: ws.description || '',
      linked: currentId ? (ws.chapterIds || []).includes(currentId) : false,
    }))
  }

  const getCharacterItems = () => {
    const q = search.trim().toLowerCase()
    return characters.filter((ch) => {
      if (!q) return true
      return ch.name.toLowerCase().includes(q) || (ch.alias || '').toLowerCase().includes(q)
    }).map((ch) => ({
      id: ch.id,
      name: ch.name + (ch.alias ? ` · ${ch.alias}` : ''),
      desc: ch.realm || ch.affiliation || '',
      linked: currentId ? (ch.chapterIds || []).includes(currentId) : false,
    }))
  }

  const getPlotItems = () => {
    const q = search.trim().toLowerCase()
    return plots.filter((pp) => {
      if (!q) return true
      return pp.name.toLowerCase().includes(q) || (pp.description || '').toLowerCase().includes(q)
    }).map((pp) => ({
      id: pp.id,
      name: pp.name,
      desc: pp.description || '',
      linked: currentId ? pp.chapterId === currentId : false,
    }))
  }

  const getItems = () => {
    if (rightPanelTab === 'worldview') return getWorldviewItems()
    if (rightPanelTab === 'character') return getCharacterItems()
    return getPlotItems()
  }

  const items = getItems()
  const linked = items.filter((i) => i.linked)
  const unlinked = items.filter((i) => !i.linked)

  const handleToggleLink = (id: string, isLinked: boolean) => {
    if (!currentId) return
    if (rightPanelTab === 'worldview') {
      if (isLinked) removeChapterLink(id, currentId)
      else addChapterLink(id, currentId)
    } else if (rightPanelTab === 'character') {
      if (isLinked) removeChapterLinkChar(id, currentId)
      else addChapterLinkChar(id, currentId)
    } else if (rightPanelTab === 'plot') {
      if (isLinked) removePlotChapterLink(id, currentId)
      else addPlotChapterLink(id, currentId)
    }
  }

  const handleCreate = () => {
    if (rightPanelTab === 'worldview') createWorldview()
    else if (rightPanelTab === 'character') createCharacter()
    else if (rightPanelTab === 'plot') createPlot()
  }

  const handleNavigate = (id: string) => {
    if (rightPanelTab === 'worldview') {
      useWorldviewStore.getState().select(id)
      useUIStore.getState().navigate('worldview')
    } else if (rightPanelTab === 'character') {
      useCharacterStore.getState().select(id)
      useUIStore.getState().navigate('character')
    } else if (rightPanelTab === 'plot') {
      usePlotStore.getState().select(id)
      useUIStore.getState().navigate('plot')
    }
  }

  return (
    <aside className="sidebar-right">
      <div className="sr-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`sr-tab ${rightPanelTab === tab.key ? 'active' : ''}`}
            onClick={() => setRightPanelTab(tab.key)}
          >
            <Icon name={tab.icon} size={13} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="sr-search">
        <span className="search-icon">
          <Icon name="search" size={14} />
        </span>
        <input
          type="text"
          placeholder="搜索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="sr-scroll">
        {linked.length > 0 && (
          <>
            <div className="sr-section-label">
              <span>关联 · 当前章节</span>
              <button className="btn-add-sm" onClick={handleCreate} title="新建">
                <Icon name="plus" size={12} />
              </button>
            </div>
            <div className="sr-cards">
              {linked.map((item) => (
                <div key={item.id} className="sr-card">
                  <div className="src-header">
                    <span className={`src-type ${typeClass}`}>{currentTab.label}</span>
                    <span className="src-linked" />
                  </div>
                  <div className="src-title">{item.name}</div>
                  <div className="src-desc">{item.desc}</div>
                  <div className="src-footer">
                    <button className="src-ai-btn" onClick={() => handleNavigate(item.id)}>
                      <Icon name="zap" size={10} />
                      展开设定
                    </button>
                    <button
                      className="src-link-toggle linked"
                      onClick={() => handleToggleLink(item.id, true)}
                    >
                      已关联
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {unlinked.length > 0 && (
          <>
            <div className="sr-divider" />
            <div className="sr-section-label">
              <span>其他</span>
            </div>
            <div className="sr-cards">
              {unlinked.map((item) => (
                <div key={item.id} className="sr-card">
                  <div className="src-header">
                    <span className={`src-type ${typeClass}`}>{currentTab.label}</span>
                  </div>
                  <div className="src-title">{item.name}</div>
                  <div className="src-desc">{item.desc}</div>
                  <div className="src-footer">
                    <button className="src-ai-btn" onClick={() => handleNavigate(item.id)}>
                      <Icon name="zap" size={10} />
                      展开设定
                    </button>
                    <button
                      className="src-link-toggle"
                      onClick={() => handleToggleLink(item.id, false)}
                    >
                      关联
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {items.length === 0 && (
          <div className="sr-empty">
            <p>暂无{currentTab.label}，点击 + 新建</p>
          </div>
        )}
      </div>
    </aside>
  )
}
