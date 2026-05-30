import { type PlotPoint, PP_STATUS_MAP, PP_TYPE_MAP } from '@/types/plot'
import { type Chapter } from '@/types/chapter'
import { type Character } from '@/types/character'
import { Icon } from '@/components/ui'

interface PlotTimelineNodeProps {
  plot: PlotPoint
  isSub?: boolean
  subPlots: PlotPoint[]
  chapters: Chapter[]
  characters: Character[]
  characterFilter: string
  onSelect: (id: string) => void
}

export function PlotTimelineNode({
  plot,
  isSub = false,
  subPlots,
  chapters,
  characters,
  characterFilter,
  onSelect,
}: PlotTimelineNodeProps) {
  const statusInfo = PP_STATUS_MAP[plot.status]
  const typeInfo = PP_TYPE_MAP[plot.type]
  const chapter = plot.chapterId ? chapters.find((c) => c.id === plot.chapterId) : null
  const isHighlighted = characterFilter
    ? plot.linkedCharacterIds.includes(characterFilter)
    : true

  return (
    <div className={`pp-tl-node${isSub ? ' pp-tl-sub' : ''}${!isHighlighted ? ' dimmed' : ''}`}>
      <div className={`pp-tl-dot pp-tl-dot-${plot.status}`} />
      <div className="pp-tl-node-body">
        <div className="pp-tl-node-header">
          <span className="pp-tl-name">{plot.name}</span>
          <span className={`pp-tl-type-badge ${plot.type}`}>
            {typeInfo.label}
          </span>
          <span className={`pp-tl-status-badge ${plot.status}`}>
            {statusInfo.label}
          </span>
        </div>
        {plot.timeLabel && <div className="pp-tl-time">{plot.timeLabel}</div>}
        {plot.description && <div className="pp-tl-desc">{plot.description}</div>}
        <div className="pp-tl-footer">
          {chapter && (
            <span className="pp-tl-chapter">
              <Icon name="book" size={12} />
              CH.{String(chapters.indexOf(chapter) + 1).padStart(2, '0')} {chapter.title}
            </span>
          )}
          {plot.tags.length > 0 && (
            <div className="pp-tl-tags">
              {plot.tags.map((tag, i) => (
                <span key={i} className={`pp-tl-tag${tag === '伏笔' ? ' foreshadow-tag' : ''}`}>
                  {tag}
                </span>
              ))}
            </div>
          )}
          {plot.linkedCharacterIds.length > 0 && (
            <div className="pp-tl-char-chips">
              {plot.linkedCharacterIds.map((cid) => {
                const ch = characters.find((c) => c.id === cid)
                return ch ? (
                  <span key={cid} className="pp-tl-char-chip">
                    <Icon name="user" size={10} />
                    {ch.name}
                  </span>
                ) : null
              })}
            </div>
          )}
          <button
            className="pp-tl-edit-btn"
            onClick={() => onSelect(plot.id)}
          >
            <Icon name="eye" size={12} />编辑
          </button>
        </div>
      </div>
      {!isSub && subPlots.map((sub) => (
        <PlotTimelineNode
          key={sub.id}
          plot={sub}
          isSub
          subPlots={[]}
          chapters={chapters}
          characters={characters}
          characterFilter={characterFilter}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
