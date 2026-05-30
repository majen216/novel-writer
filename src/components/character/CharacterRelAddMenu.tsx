import type { Character } from '@/types'
import { CP_REL_TYPES } from '@/stores/useCharacterStore'

interface CharacterRelAddMenuProps {
  relAddOpenId: string | null
  characters: Character[]
  relAddType: string
  relAddTarget: string
  relAddDesc: string
  relAddPos: { top: number; left: number }
  onSetRelAddType: (v: string) => void
  onSetRelAddTarget: (v: string) => void
  onSetRelAddDesc: (v: string) => void
  onConfirm: (chId: string) => void
  onCancel: () => void
}

export function CharacterRelAddMenu({
  relAddOpenId,
  characters,
  relAddType,
  relAddTarget,
  relAddDesc,
  relAddPos,
  onSetRelAddType,
  onSetRelAddTarget,
  onSetRelAddDesc,
  onConfirm,
  onCancel,
}: CharacterRelAddMenuProps) {
  if (!relAddOpenId) return null

  return (
    <>
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 199 }}
        onClick={onCancel}
      />
      <div
        className="cp-rel-add-menu open"
        style={{ top: relAddPos.top, left: relAddPos.left }}
      >
        <div className="cpram-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width={14} height={14}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>
          添加关系
        </div>
        <div className="cpram-row">
          <select
            value={relAddType}
            onChange={(e) => onSetRelAddType(e.target.value)}
          >
            {CP_REL_TYPES.map((rt) => (
              <option key={rt} value={rt}>{rt}</option>
            ))}
          </select>
          <select
            value={relAddTarget}
            onChange={(e) => onSetRelAddTarget(e.target.value)}
          >
            <option value="">选择角色</option>
            {characters
              .filter((c) => c.id !== relAddOpenId)
              .map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
          </select>
        </div>
        <input
          type="text"
          placeholder="关系描述..."
          value={relAddDesc}
          onChange={(e) => onSetRelAddDesc(e.target.value)}
        />
        <div className="cpram-actions">
          <button className="cpram-cancel" onClick={onCancel}>
            取消
          </button>
          <button
            className="cpram-confirm"
            onClick={() => onConfirm(relAddOpenId)}
          >
            确认
          </button>
        </div>
      </div>
    </>
  )
}
