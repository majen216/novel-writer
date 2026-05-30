import { type RefObject } from 'react'
import { type PlotPoint } from '@/types/plot'
import { type Chapter } from '@/types/chapter'
import { type Character } from '@/types/character'
import { type WorldSetting } from '@/types/worldview'
import { type TagConfig } from '@/types/tag'
import { Icon } from '@/components/ui'

interface PlotEditPanelProps {
  selectedPlot: PlotPoint
  editName: string
  setEditName: (v: string) => void
  editType: string
  setEditType: (v: string) => void
  editParentId: string
  setEditParentId: (v: string) => void
  editStatus: string
  setEditStatus: (v: string) => void
  editTimeLabel: string
  setEditTimeLabel: (v: string) => void
  editChapterId: string
  setEditChapterId: (v: string) => void
  editDescription: string
  setEditDescription: (v: string) => void
  editDetail: string
  setEditDetail: (v: string) => void
  editForeshadowId: string
  setEditForeshadowId: (v: string) => void
  editForeshadowStatus: string
  setEditForeshadowStatus: (v: string) => void
  chapters: Chapter[]
  characters: Character[]
  worldviews: WorldSetting[]
  plots: PlotPoint[]
  tagAddOpenId: string | null
  setTagAddOpenId: (v: string | null) => void
  tagCustomInput: string
  setTagCustomInput: (v: string) => void
  charAddOpenId: string | null
  setCharAddOpenId: (v: string | null) => void
  worldAddOpenId: string | null
  setWorldAddOpenId: (v: string | null) => void
  saveState: 'idle' | 'saving' | 'saved'
  isStreaming: boolean
  onSave: () => void
  onAIExpand: () => void
  onAddPresetTag: (plotId: string, tagName: string) => void
  onAddCustomTag: (plotId: string) => void
  onAddCharacter: (plotId: string, charId: string) => void
  onAddWorld: (plotId: string, worldId: string) => void
  onRemoveTag: (plotId: string, idx: number) => void
  onRemoveCharacterLink: (plotId: string, charId: string) => void
  onRemoveWorldLink: (plotId: string, worldId: string) => void
  onBack: () => void
  onConfirmDelete: (id: string) => void
  tagAddRef: RefObject<HTMLButtonElement | null>
  plotTags: TagConfig[]
}

export function PlotEditPanel({
  selectedPlot,
  editName,
  setEditName,
  editType,
  setEditType,
  editParentId,
  setEditParentId,
  editStatus,
  setEditStatus,
  editTimeLabel,
  setEditTimeLabel,
  editChapterId,
  setEditChapterId,
  editDescription,
  setEditDescription,
  editDetail,
  setEditDetail,
  editForeshadowId,
  setEditForeshadowId,
  editForeshadowStatus,
  setEditForeshadowStatus,
  chapters,
  characters,
  worldviews,
  plots,
  tagAddOpenId,
  setTagAddOpenId,
  tagCustomInput,
  setTagCustomInput,
  charAddOpenId,
  setCharAddOpenId,
  worldAddOpenId,
  setWorldAddOpenId,
  saveState,
  isStreaming,
  onSave,
  onAIExpand,
  onAddPresetTag,
  onAddCustomTag,
  onAddCharacter,
  onAddWorld,
  onRemoveTag,
  onRemoveCharacterLink,
  onRemoveWorldLink,
  onBack,
  onConfirmDelete,
  tagAddRef,
  plotTags,
}: PlotEditPanelProps) {
  const parentOptions = plots.filter((p) => p.id !== selectedPlot.id && p.type === 'main')

  return (
    <>
      <button
        className="pp-back-btn"
        onClick={onBack}
        title="返回列表"
      >
        <Icon name="arrow-left" size={16} />
      </button>

      <div className="pp-edit-section">
        <div className="pp-edit-label">名称</div>
        <input className="pp-edit-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">类型</div>
        <select className="pp-edit-select" value={editType} onChange={(e) => setEditType(e.target.value)}>
          <option value="main">主线</option>
          <option value="sub">支线</option>
        </select>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">父节点</div>
        <select className="pp-edit-select" value={editParentId} onChange={(e) => setEditParentId(e.target.value)}>
          <option value="">无（顶级）</option>
          {parentOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">状态</div>
        <select className="pp-edit-select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
          <option value="planned">计划中</option>
          <option value="writing">写作中</option>
          <option value="completed">已完成</option>
        </select>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">时间标签</div>
        <input className="pp-edit-input" value={editTimeLabel} onChange={(e) => setEditTimeLabel(e.target.value)} placeholder="如：第一卷第三章" />
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">关联章节</div>
        <select className="pp-edit-select" value={editChapterId} onChange={(e) => setEditChapterId(e.target.value)}>
          <option value="">未设置</option>
          {chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>
              CH.{String(chapters.indexOf(ch) + 1).padStart(2, '0')} {ch.title}
            </option>
          ))}
        </select>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">描述</div>
        <textarea className="pp-edit-textarea" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={3} />
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">标签</div>
        <div className="pp-tag-chips">
          {selectedPlot.tags.map((tag, idx) => (
            <span key={idx} className={`pp-tag-chip${tag === '伏笔' ? ' foreshadow-tag' : ''}`}>
              {tag}
              <span className="ptc-remove" onClick={() => onRemoveTag(selectedPlot.id, idx)}>×</span>
            </span>
          ))}
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <button
              ref={tagAddRef}
              className="pp-tag-add-btn"
              onClick={() => {
                setTagAddOpenId(tagAddOpenId === selectedPlot.id ? null : selectedPlot.id)
                setTagCustomInput('')
              }}
            >
              <Icon name="plus" size={12} />添加标签
            </button>
            {tagAddOpenId === selectedPlot.id && (
              <div className="pp-tag-add-dropdown">
                <div className="pp-tag-add-menu">
                  {plotTags.map((t) => t.name).filter((t) => !selectedPlot.tags.includes(t)).map((tag) => (
                    <div
                      key={tag}
                      className="ptm-item"
                      onClick={() => onAddPresetTag(selectedPlot.id, tag)}
                    >
                      {tag}
                    </div>
                  ))}
                  <div className="ptm-custom">
                    <input
                      type="text"
                      placeholder="自定义标签..."
                      value={tagCustomInput}
                      onChange={(e) => setTagCustomInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') onAddCustomTag(selectedPlot.id)
                      }}
                    />
                    <button onClick={() => onAddCustomTag(selectedPlot.id)}>
                      <Icon name="check" size={12} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">关联角色</div>
        <div className="pp-link-chips">
          {selectedPlot.linkedCharacterIds.map((cid) => {
            const ch = characters.find((c) => c.id === cid)
            return ch ? (
              <span key={cid} className="pp-link-chip">
                <Icon name="user" size={10} />
                {ch.name}
                <span className="plc-remove" onClick={() => onRemoveCharacterLink(selectedPlot.id, cid)}>×</span>
              </span>
            ) : null
          })}
          {charAddOpenId === selectedPlot.id ? (
            <select
              className="pp-edit-select"
              style={{ width: 'auto', fontSize: 12 }}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) onAddCharacter(selectedPlot.id, e.target.value)
              }}
              onBlur={() => setCharAddOpenId(null)}
            >
              <option value="">选择角色</option>
              {characters
                .filter((c) => !selectedPlot.linkedCharacterIds.includes(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
          ) : (
            <button
              className="pp-link-add-btn"
              onClick={() => setCharAddOpenId(selectedPlot.id)}
            >
              <Icon name="plus" size={12} />添加角色
            </button>
          )}
        </div>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">关联世界观</div>
        <div className="pp-link-chips">
          {selectedPlot.linkedWorldIds.map((wid) => {
            const ws = worldviews.find((w) => w.id === wid)
            return ws ? (
              <span key={wid} className="pp-link-chip">
                <Icon name="globe" size={10} />
                {ws.name}
                <span className="plc-remove" onClick={() => onRemoveWorldLink(selectedPlot.id, wid)}>×</span>
              </span>
            ) : null
          })}
          {worldAddOpenId === selectedPlot.id ? (
            <select
              className="pp-edit-select"
              style={{ width: 'auto', fontSize: 12 }}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) onAddWorld(selectedPlot.id, e.target.value)
              }}
              onBlur={() => setWorldAddOpenId(null)}
            >
              <option value="">选择世界观</option>
              {worldviews
                .filter((w) => !selectedPlot.linkedWorldIds.includes(w.id))
                .map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
            </select>
          ) : (
            <button
              className="pp-link-add-btn"
              onClick={() => setWorldAddOpenId(selectedPlot.id)}
            >
              <Icon name="plus" size={12} />添加世界观
            </button>
          )}
        </div>
      </div>

      <div className="pp-edit-section">
        <div className="pp-edit-label">伏笔状态</div>
        <select className="pp-edit-select" value={editForeshadowStatus} onChange={(e) => setEditForeshadowStatus(e.target.value)}>
          <option value="none">无伏笔</option>
          <option value="planted">已埋设</option>
          <option value="resolved">已回收</option>
          <option value="abandoned">已废弃</option>
        </select>
      </div>

      {editForeshadowStatus !== 'none' && (
        <div className="pp-edit-section">
          <div className="pp-edit-label">伏笔回收点</div>
          <select className="pp-edit-select" value={editForeshadowId} onChange={(e) => setEditForeshadowId(e.target.value)}>
            <option value="">未设置</option>
            {plots
              .filter((p) => p.id !== selectedPlot.id)
              .map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
          </select>
        </div>
      )}

      <div className="pp-edit-section">
        <div className="pp-edit-label">详细剧情</div>
        <textarea className="pp-edit-textarea" value={editDetail} onChange={(e) => setEditDetail(e.target.value)} rows={6} />
      </div>

      <div className="pp-edit-actions">
        <button
          className={`ppe-btn ppe-btn-save${saveState === 'saving' ? ' saving' : ''}${saveState === 'saved' ? ' saved' : ''}`}
          onClick={onSave}
        >
          <Icon name={saveState === 'saved' ? 'check' : 'save'} size={14} />
          {saveState === 'saved' ? '已保存' : '保存'}
        </button>
        <button className="ppe-btn ppe-btn-delete" onClick={() => onConfirmDelete(selectedPlot.id)}>
          <Icon name="trash" size={14} />删除
        </button>
        <button className={`ppe-btn ppe-btn-ai${isStreaming ? ' ai-loading' : ''}`} onClick={onAIExpand} disabled={isStreaming} title="AI将根据剧情描述扩写更详细的剧情内容">
          <Icon name="zap" size={14} />{isStreaming ? 'AI扩写中...' : 'AI扩写'}
        </button>
      </div>
    </>
  )
}
