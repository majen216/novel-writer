import { useEffect, useCallback, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Icon } from '@/components/ui/Icon'
import { useChapterStore } from '@/stores/useChapterStore'
import { useAIStore, type AICommand } from '@/stores/useAIStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { chatStream, buildChapterPrompt, buildOutlinePrompt } from '@/services/aiService'
import type { WritingStyle } from '@/types'

export function ChapterEditor() {
  const currentId = useChapterStore(s => s.currentId)
  const chapter = useChapterStore(s => s.chapters.find(c => c.id === s.currentId))
  const setDirty = useChapterStore(s => s.setDirty)
  const setEditing = useChapterStore(s => s.setEditing)
  const updateChapter = useChapterStore(s => s.updateChapter)
  const executeCommand = useAIStore((s) => s.executeCommand)
  const isStreaming = useAIStore((s) => s.isStreaming)
  const worldviews = useWorldviewStore((s) => s.worldviews)
  const characters = useCharacterStore((s) => s.characters)
  const plots = usePlotStore((s) => s.plots)
  const settings = useSettingsStore()
  const aiStore = useAIStore()
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved'>('saved')
  const [activeCommand, setActiveCommand] = useState<string | null>(null)
  const [title, setTitle] = useState(chapter?.title || '')
  const [mode, setMode] = useState<'plan' | 'edit'>(!chapter?.content || chapter.wordCount === 0 ? 'plan' : 'edit')
  const [linkedWorldviewIds, setLinkedWorldviewIds] = useState<string[]>([])
  const [linkedCharacterIds, setLinkedCharacterIds] = useState<string[]>([])
  const [linkedPlotIds, setLinkedPlotIds] = useState<string[]>([])
  const [plotPoints, setPlotPoints] = useState<string[]>([])
  const [newPoint, setNewPoint] = useState('')
  const [useStyleOverride, setUseStyleOverride] = useState(false)
  const [styleOverride, setStyleOverride] = useState<WritingStyle | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const originalContent = useRef<{ title: string; content: string } | null>(null)

  const flushAutoSave = useCallback(() => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current)
      autoSaveTimer.current = null
    }
  }, [])

  const scheduleAutoSave = useCallback((getTitle: () => string, getContent: () => string) => {
    flushAutoSave()
    setSaveStatus('saving')
    setDirty(true)
    autoSaveTimer.current = setTimeout(() => {
      const ch = useChapterStore.getState().chapters.find(c => c.id === useChapterStore.getState().currentId)
      if (ch) {
        updateChapter(ch.id, {
          title: getTitle(),
          content: getContent(),
        })
        setSaveStatus('saved')
      }
      autoSaveTimer.current = null
    }, 1500)
  }, [updateChapter, setDirty, flushAutoSave])

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: '开始书写你的故事...' }),
    ],
    content: chapter?.content || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      scheduleAutoSave(
        () => useChapterStore.getState().chapters.find(c => c.id === useChapterStore.getState().currentId)?.title || title,
        () => html,
      )
    },
    editorProps: {
      attributes: {
        class: 'ce-editor',
      },
    },
  })

  useEffect(() => {
    if (editor && chapter) {
      editor.commands.setContent(chapter.content || '')
      setTitle(chapter.title || '')
      originalContent.current = { title: chapter.title || '', content: chapter.content || '' }
    }
  }, [currentId]) // eslint-disable-line

  useEffect(() => {
    if (chapter) {
      const wvIds = worldviews.filter(w => w.chapterIds?.includes(chapter.id)).map(w => w.id)
      const chIds = characters.filter(c => c.chapterIds?.includes(chapter.id)).map(c => c.id)
      const plIds = plots.filter(p => p.chapterId === chapter.id).map(p => p.id)
      setLinkedWorldviewIds(wvIds)
      setLinkedCharacterIds(chIds)
      setLinkedPlotIds(plIds)
      setPlotPoints(chapter.plotPoints || [])
      setStyleOverride(chapter.styleOverride || null)
      setUseStyleOverride(chapter.styleOverride !== null)
      setMode(!chapter.content || chapter.wordCount === 0 ? 'plan' : 'edit')
    }
  }, [chapter?.id])

  useEffect(() => {
    if (chapter && !originalContent.current) {
      originalContent.current = { title: chapter.title, content: chapter.content || '' }
    }
  }, [chapter])

  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setTitle(val)
    scheduleAutoSave(
      () => val,
      () => editor?.getHTML() || chapter?.content || '',
    )
  }, [chapter, editor, scheduleAutoSave])

  const handleSave = useCallback(() => {
    if (chapter && editor) {
      flushAutoSave()
      updateChapter(chapter.id, {
        title: title,
        content: editor.getHTML(),
      })
      setSaveStatus('saved')
      setEditing(false)
    }
  }, [chapter, editor, title, updateChapter, setEditing, flushAutoSave])

  const handleCancel = useCallback(() => {
    if (chapter && editor && originalContent.current) {
      flushAutoSave()
      setTitle(originalContent.current.title)
      updateChapter(chapter.id, {
        title: originalContent.current.title,
        content: originalContent.current.content,
      })
      editor.commands.setContent(originalContent.current.content)
      originalContent.current = null
      setDirty(false)
    }
    setEditing(false)
  }, [chapter, editor, updateChapter, setEditing, setDirty, flushAutoSave])

  const handleAICommand = async (command: AICommand) => {
    if (!editor || isStreaming) return
    setActiveCommand(command)
    const { from, to } = editor.state.selection
    const selectedText = from !== to ? editor.state.doc.textBetween(from, to, '\n') : ''
    const chapterContent = editor.getText()

    try {
      const result = await executeCommand(command, {
        selectedText,
        chapterContent,
        worldviews,
        characters,
        plots,
      })

      if (result) {
        if (command === 'continue') {
          editor.chain().focus().insertContentAt(editor.state.doc.content.size, result).run()
        } else if (from !== to) {
          editor.chain().focus().insertContentAt({ from, to }, result).run()
        }
      }
    } catch (err) {
      console.error('AI command failed:', err)
    }
    setActiveCommand(null)
  }

  const toggleLinkedId = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  const addPlotPoint = () => {
    if (newPoint.trim()) {
      setPlotPoints([...plotPoints, newPoint.trim()])
      setNewPoint('')
    }
  }

  const removePlotPoint = (index: number) => {
    setPlotPoints(plotPoints.filter((_, i) => i !== index))
  }

  const savePlanData = () => {
    if (!chapter) return
    updateChapter(chapter.id, {
      plotPoints,
      styleOverride: useStyleOverride ? styleOverride : null,
    })
  }

  const getActiveStyle = (): WritingStyle => {
    if (useStyleOverride && styleOverride) return styleOverride
    return settings.writingStyle || { perspective: 'third-limited', tone: 'serious', proseStyle: 'detailed', reference: '', 禁忌: '' }
  }

  const handleGenerate = async (type: 'chapter' | 'outline') => {
    if (!chapter) return
    savePlanData()
    setIsGenerating(true)
    try {
      const style = getActiveStyle()
      const linkedWVs = worldviews.filter((w) => linkedWorldviewIds.includes(w.id))
      const linkedChars = characters.filter((c) => linkedCharacterIds.includes(c.id))
      const linkedPlots = plots.filter((p) => linkedPlotIds.includes(p.id))
      const chapters = useChapterStore.getState().chapters
      const chIdx = chapters.findIndex((c) => c.id === chapter.id)
      const prevChapter = chIdx > 0 ? chapters[chIdx - 1] : null
      const prevSummary = prevChapter?.content ? prevChapter.content.slice(-1000) : undefined

      const messages = type === 'chapter'
        ? buildChapterPrompt({ style, worldviews: linkedWVs, characters: linkedChars, plots: linkedPlots, plotPoints, prevChapterSummary: prevSummary })
        : buildOutlinePrompt({ style, worldviews: linkedWVs, characters: linkedChars, plots: linkedPlots, plotPoints, prevChapterSummary: prevSummary })

      let result = ''
      await chatStream(messages, (chunk) => {
        result += chunk
      })

      const html = result
        .split(/\n\n+/)
        .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
        .join('')
      updateChapter(chapter.id, { content: html })
      editor.commands.setContent(html)
      setMode('edit')
    } catch (err) {
      console.error('Generation failed:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault()
        if (chapter && editor) {
          flushAutoSave()
          updateChapter(chapter.id, {
            title: title,
            content: editor.getHTML(),
          })
          setSaveStatus('saved')
        }
      }
      if (e.key === 'Escape') {
        handleCancel()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [chapter, editor, title, updateChapter, handleCancel, flushAutoSave])

  if (!chapter || !editor) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <div className="ce-header">
        <div className="ce-mode-tabs">
          <button className={mode === 'plan' ? 'active' : ''} onClick={() => setMode('plan')}>
            <Icon name="list" size={14} />规划
          </button>
          <button className={mode === 'edit' ? 'active' : ''} onClick={() => setMode('edit')}>
            <Icon name="book" size={14} />编辑
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="ce-stats"><span>字数 {chapter.wordCount.toLocaleString()}</span></div>
          <div className={`save-indicator ${saveStatus === 'saving' ? 'saving' : 'saved'}`}>
            <span className="si-dot" />
            <span id="saveLabel">{saveStatus === 'saving' ? '保存中…' : '已保存'}</span>
          </div>
        </div>
      </div>

      {mode === 'plan' && (
        <div className="ce-plan-area">
          <div className="cep-section">
            <div className="cep-section-title">
              <Icon name="globe" size={14} />
              <span>关联世界观</span>
            </div>
            <div className="cep-checkbox-grid">
              {worldviews.map((ws) => (
                <label key={ws.id} className="cep-checkbox-item">
                  <input type="checkbox" checked={linkedWorldviewIds.includes(ws.id)} onChange={() => toggleLinkedId(linkedWorldviewIds, setLinkedWorldviewIds, ws.id)} />
                  <span>{ws.name}</span>
                </label>
              ))}
              {worldviews.length === 0 && <span className="cep-empty">暂无世界观设定</span>}
            </div>
          </div>

          <div className="cep-section">
            <div className="cep-section-title">
              <Icon name="user" size={14} />
              <span>关联角色</span>
            </div>
            <div className="cep-checkbox-grid">
              {characters.map((ch) => (
                <label key={ch.id} className="cep-checkbox-item">
                  <input type="checkbox" checked={linkedCharacterIds.includes(ch.id)} onChange={() => toggleLinkedId(linkedCharacterIds, setLinkedCharacterIds, ch.id)} />
                  <span>{ch.name}</span>
                </label>
              ))}
              {characters.length === 0 && <span className="cep-empty">暂无角色设定</span>}
            </div>
          </div>

          <div className="cep-section">
            <div className="cep-section-title">
              <Icon name="activity" size={14} />
              <span>关联剧情</span>
            </div>
            <div className="cep-checkbox-grid">
              {plots.map((p) => (
                <label key={p.id} className="cep-checkbox-item">
                  <input type="checkbox" checked={linkedPlotIds.includes(p.id)} onChange={() => toggleLinkedId(linkedPlotIds, setLinkedPlotIds, p.id)} />
                  <span>{p.name}</span>
                </label>
              ))}
              {plots.length === 0 && <span className="cep-empty">暂无剧情设定</span>}
            </div>
          </div>

          <div className="cep-section">
            <div className="cep-section-title">
              <Icon name="list" size={14} />
              <span>剧情要点</span>
            </div>
            <div className="cep-points">
              {plotPoints.map((point, i) => (
                <div key={i} className="cep-point">
                  <span className="cep-point-num">{i + 1}</span>
                  <span className="cep-point-text">{point}</span>
                  <button className="cep-point-remove" onClick={() => removePlotPoint(i)}>×</button>
                </div>
              ))}
            </div>
            <div className="cep-point-add">
              <input
                className="cep-point-input"
                value={newPoint}
                onChange={(e) => setNewPoint(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') addPlotPoint() }}
                placeholder="输入剧情要点后按回车添加..."
              />
              <button className="cep-point-add-btn" onClick={addPlotPoint}>添加</button>
            </div>
          </div>

          <div className="cep-section">
            <div className="cep-section-title">
              <Icon name="pen-tool" size={14} />
              <span>文风设定</span>
            </div>
            <label className="cep-checkbox-item">
              <input type="checkbox" checked={useStyleOverride} onChange={(e) => setUseStyleOverride(e.target.checked)} />
              <span>本章使用独立文风（覆盖全局设定）</span>
            </label>
            {useStyleOverride && (
              <div className="cep-style-override">
                <div className="cep-style-row">
                  <select className="ap-select" value={styleOverride?.perspective || 'third-limited'} onChange={(e) => setStyleOverride({ ...styleOverride!, perspective: e.target.value })}>
                    <option value="first">第一人称</option>
                    <option value="third-limited">第三人称有限</option>
                    <option value="third-omniscient">第三人称全知</option>
                    <option value="multi">多视角切换</option>
                  </select>
                  <select className="ap-select" value={styleOverride?.tone || 'serious'} onChange={(e) => setStyleOverride({ ...styleOverride!, tone: e.target.value })}>
                    <option value="serious">严肃</option>
                    <option value="humorous">幽默</option>
                    <option value="dark">暗黑</option>
                    <option value="lyrical">抒情</option>
                    <option value="passionate">热血</option>
                    <option value="elegant">淡雅</option>
                  </select>
                  <select className="ap-select" value={styleOverride?.proseStyle || 'detailed'} onChange={(e) => setStyleOverride({ ...styleOverride!, proseStyle: e.target.value })}>
                    <option value="concise">简洁</option>
                    <option value="detailed">细腻</option>
                    <option value="poetic">诗意</option>
                    <option value="plain">白描</option>
                    <option value="ornate">华丽</option>
                  </select>
                </div>
              </div>
            )}
            {!useStyleOverride && (
              <div className="cep-style-global">
                使用全局文风：{({ 'first': '第一人称', 'third-limited': '第三人称有限', 'third-omniscient': '第三人称全知', 'multi': '多视角' } as Record<string,string>)[settings.writingStyle?.perspective || 'third-limited']} · {({ 'serious': '严肃', 'humorous': '幽默', 'dark': '暗黑', 'lyrical': '抒情', 'passionate': '热血', 'elegant': '淡雅' } as Record<string,string>)[settings.writingStyle?.tone || 'serious']} · {({ 'concise': '简洁', 'detailed': '细腻', 'poetic': '诗意', 'plain': '白描', 'ornate': '华丽' } as Record<string,string>)[settings.writingStyle?.proseStyle || 'detailed']}
              </div>
            )}
          </div>

          <div className="cep-actions">
            <button className="cep-generate-btn" onClick={() => handleGenerate('chapter')} disabled={isGenerating || plotPoints.length === 0}>
              <Icon name="zap" size={14} />
              {isGenerating ? '生成中...' : '生成本章'}
            </button>
            <button className="cep-outline-btn" onClick={() => handleGenerate('outline')} disabled={isGenerating || plotPoints.length === 0}>
              <Icon name="list" size={14} />
              {isGenerating ? '生成中...' : '生成大纲'}
            </button>
          </div>
        </div>
      )}
      {mode === 'edit' && (
        <div className="ce-scroll-area">
          <input
            className="ce-title-editable"
            value={title}
            onChange={handleTitleChange}
            placeholder="章节标题"
          />

          <div className="fmt-toolbar" id="fmtToolbar">
            <button
              className={`fmt-btn ${editor.isActive('bold') ? 'active' : ''}`}
              onMouseDown={e => e.preventDefault()}
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="加粗 (Ctrl+B)"
            >
              <svg viewBox="0 0 24 24"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>
              加粗
            </button>
            <button
              className={`fmt-btn ${editor.isActive('italic') ? 'active' : ''}`}
              onMouseDown={e => e.preventDefault()}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="斜体 (Ctrl+I)"
            >
              <svg viewBox="0 0 24 24"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>
              斜体
            </button>
            <button
              className={`fmt-btn ${editor.isActive('strike') ? 'active' : ''}`}
              onMouseDown={e => e.preventDefault()}
              onClick={() => editor.chain().focus().toggleStrike().run()}
              title="删除线"
            >
              <svg viewBox="0 0 24 24"><path d="M16 4H9a3 3 0 0 0-3 3v0a3 3 0 0 0 3 3h6"/><line x1="4" y1="12" x2="20" y2="12"/><path d="M15 12a3 3 0 1 1 0 6H8"/></svg>
              删除线
            </button>
            <span className="fmt-sep" />
            <button
              className="fmt-btn"
              onMouseDown={e => e.preventDefault()}
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              title="场景分隔线"
            >
              <svg viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12" stroke-dasharray="4 3"/></svg>
              分隔
            </button>
          </div>

          <EditorContent editor={editor} />
        </div>
      )}

      <div className="ce-toolbar-editing">
        <div className="tb-left">
          <button className="btn btn-save" onClick={handleSave}>
            <Icon name="save" size={14} />
            保存
          </button>
          <button className="btn btn-cancel" onClick={handleCancel}>
            <Icon name="x" size={14} />
            取消
          </button>
          <button className="btn btn-preview" onClick={handleSave}>
            <Icon name="eye" size={14} />
            预览
          </button>
        </div>
        <div className="tb-right">
          <button className={`btn btn-ai-rewrite${activeCommand === 'rewrite' ? ' ai-loading' : ''}`} onClick={() => handleAICommand('rewrite')} disabled={isStreaming} title="AI将改写选中的文本，保持核心含义但优化表达">
            <Icon name="zap" size={14} />
            {activeCommand === 'rewrite' ? '改写中...' : '改写选中'}
          </button>
          <button className={`btn btn-ai-expand${activeCommand === 'expand' ? ' ai-loading' : ''}`} onClick={() => handleAICommand('expand')} disabled={isStreaming} title="AI将扩写选中的文本，增加细节和描写">
            <Icon name="arrow-right" size={14} />
            {activeCommand === 'expand' ? '扩写中...' : '扩写选中'}
          </button>
          <button className={`btn btn-ai-continue${activeCommand === 'continue' ? ' ai-loading' : ''}`} onClick={() => handleAICommand('continue')} disabled={isStreaming} title="AI将从当前内容末尾续写，保持风格一致">
            <Icon name="zap" size={14} />
            {activeCommand === 'continue' ? '续写中...' : 'AI 续写'}
          </button>
          <button className={`btn btn-ai-polish${activeCommand === 'polish' ? ' ai-loading' : ''}`} onClick={() => handleAICommand('polish')} disabled={isStreaming} title="AI将润色当前选中的文本，使其更加流畅优美">
            <Icon name="zap" size={14} />
            {activeCommand === 'polish' ? '润色中...' : '润色'}
          </button>
        </div>
      </div>
    </div>
  )
}
