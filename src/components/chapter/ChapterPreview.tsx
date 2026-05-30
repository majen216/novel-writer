import { Icon } from '@/components/ui/Icon'
import { useChapterStore } from '@/stores/useChapterStore'

export function ChapterPreview() {
  const chapter = useChapterStore(s => s.chapters.find(c => c.id === s.currentId))
  const setEditing = useChapterStore(s => s.setEditing)

  if (!chapter) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dim)' }}>
        选择一个章节开始创作
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <div className="ce-header">
        <span className="ce-badge">当前章节</span>
        <div className="ce-stats">
          <span>字数 {chapter.wordCount.toLocaleString()}</span>
          <span>{new Date(chapter.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      <div className="ce-scroll-area">
        <div className="ce-title">{chapter.title || '未命名章节'}</div>
        <div className="ce-body" dangerouslySetInnerHTML={{ __html: chapter.content || '<p style="color:var(--text-dim)">暂无内容，点击编辑开始创作</p>' }} />
      </div>

      <div className="ce-toolbar">
        <div className="tb-left">
          <button className="btn btn-edit" onClick={() => setEditing(true)}>
            <Icon name="edit" size={14} />
            编辑
          </button>
          <button className="btn btn-ai-primary" onClick={() => setEditing(true)} title="进入编辑器的规划模式，使用 AI 生成续写内容">
            <Icon name="zap" size={14} />
            AI 续写下一章
          </button>
        </div>
        <div className="tb-right">
          <button className="btn btn-polish" onClick={() => setEditing(true)} title="进入编辑器，选中文字后使用 AI 润色">
            <Icon name="star" size={14} />
            润色本章
          </button>
          <button className="btn btn-polish" onClick={() => setEditing(true)} title="进入编辑器的规划模式，使用 AI 生成大纲">
            <Icon name="layout" size={14} />
            生成大纲
          </button>
        </div>
      </div>
    </div>
  )
}
