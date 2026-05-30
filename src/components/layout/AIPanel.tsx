import { useState, useEffect, useRef } from 'react'
import { Icon } from '@/components/ui'
import { useUIStore } from '@/stores/useUIStore'
import { useAIStore } from '@/stores/useAIStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useChapterStore } from '@/stores/useChapterStore'
import { useNovelStore } from '@/stores/useNovelStore'
import { buildContextPrompt, groupDebugByRequest, formatTime } from '@/services/aiService'

type Tab = 'chat' | 'debug'

export function AIPanel() {
  const aiPanelOpen = useUIStore((s) => s.aiPanelOpen)
  const toggleAIPanel = useUIStore((s) => s.toggleAIPanel)

  const chats = useAIStore((s) => s.chats)
  const currentChatId = useAIStore((s) => s.currentChatId)
  const isStreaming = useAIStore((s) => s.isStreaming)
  const streamingContent = useAIStore((s) => s.streamingContent)
  const contextIds = useAIStore((s) => s.contextIds)

  const loadChats = useAIStore((s) => s.loadChats)
  const novelLoading = useNovelStore((s) => s.loading)
  const currentNovelId = useNovelStore((s) => s.currentNovelId)
  const selectChat = useAIStore((s) => s.selectChat)
  const sendMessage = useAIStore((s) => s.sendMessage)
  const stopStreaming = useAIStore((s) => s.stopStreaming)
  const addContext = useAIStore((s) => s.addContext)
  const removeContext = useAIStore((s) => s.removeContext)
  const deleteChat = useAIStore((s) => s.deleteChat)
  const createChat = useAIStore((s) => s.createChat)
  const getDebugLog = useAIStore((s) => s.getDebugLog)
  const clearDebugLog = useAIStore((s) => s.clearDebugLog)

  const debugMode = useSettingsStore((s) => s.debugMode)
  const isConfigured = useSettingsStore((s) => s.isConfigured)

  const worldviews = useWorldviewStore((s) => s.worldviews)
  const characters = useCharacterStore((s) => s.characters)
  const plots = usePlotStore((s) => s.plots)
  const chapters = useChapterStore((s) => s.chapters)

  const [tab, setTab] = useState<Tab>('chat')
  const [input, setInput] = useState('')
  const [contextMenuOpen, setContextMenuOpen] = useState(false)
  const [expandedDebugId, setExpandedDebugId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const currentChat = chats.find((c) => c.id === currentChatId)

  useEffect(() => {
    if (!novelLoading && currentNovelId) {
      loadChats(currentNovelId)
    }
  }, [novelLoading, currentNovelId, loadChats])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentChat?.messages, streamingContent])

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return
    if (!isConfigured) return
    const msg = input.trim()
    setInput('')

    const contextPrompt = buildContextPrompt({
      worldviews: worldviews.filter((w) => contextIds.includes(w.id)),
      characters: characters.filter((c) => contextIds.includes(c.id)),
      plots: plots.filter((p) => contextIds.includes(p.id)),
      chapterContent: chapters.find((c) => contextIds.includes(c.id))?.content,
    })

    await sendMessage(msg, contextPrompt)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleNewChat = async () => {
    await createChat(contextIds)
  }

  const contextItems = contextIds.map((id) => {
    const wv = worldviews.find((w) => w.id === id)
    if (wv) return { id, type: 'worldview' as const, name: wv.name }
    const ch = characters.find((c) => c.id === id)
    if (ch) return { id, type: 'character' as const, name: ch.name }
    const pl = plots.find((p) => p.id === id)
    if (pl) return { id, type: 'plot' as const, name: pl.name }
    const chapter = chapters.find((c) => c.id === id)
    if (chapter) return { id, type: 'chapter' as const, name: `CH.${String(chapters.indexOf(chapter) + 1).padStart(2, '0')} ${chapter.title}` }
    return { id, type: 'unknown' as const, name: id }
  })

  const debugLog = getDebugLog()
  const requestGroups = groupDebugByRequest(debugLog)

  if (!aiPanelOpen) {
    return (
      <div className="ai-panel">
        <div className="ai-panel-header" onClick={toggleAIPanel}>
          <div className="aph-left">
            <Icon name="message-circle" size={16} />
            <span className="aph-label">AI 对话</span>
          </div>
          <span className="aph-chevron">
            <Icon name="chevron-up" size={14} />
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="ai-panel open">
      <div className="ai-panel-header" onClick={toggleAIPanel}>
        <div className="aph-left">
          <Icon name="message-circle" size={16} />
          <span className="aph-label">AI 对话</span>
        </div>
        <span className="aph-chevron">
          <Icon name="chevron-down" size={14} />
        </span>
      </div>

      <div className="ai-panel-body">
        <div className="ap-tabs">
          <button className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>对话</button>
          <button className={tab === 'debug' ? 'active' : ''} onClick={() => setTab('debug')}>
              Debug
              {debugLog.length > 0 && <span className="ap-debug-badge">{debugLog.length}</span>}
            </button>
          <div className="ap-tabs-right">
            <button className="ap-new-chat-btn" onClick={handleNewChat} title="新对话">
              <Icon name="plus" size={14} />
            </button>
            {currentChatId && (
              <button className="ap-delete-chat-btn" onClick={() => deleteChat(currentChatId)} title="删除对话">
                <Icon name="trash" size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="ap-context-bar">
          {contextItems.map((item) => (
            <span key={item.id} className={`ap-ctx-chip ap-ctx-${item.type}`}>
              {item.name}
              <span className="ap-ctx-remove" onClick={() => removeContext(item.id)}>×</span>
            </span>
          ))}
          <button className="ap-ctx-add" onClick={() => setContextMenuOpen(!contextMenuOpen)}>+</button>
          {contextMenuOpen && (
            <div className="ap-ctx-menu">
              {chapters.map((ch) => (
                <div key={ch.id} className="ap-ctx-item" onClick={() => { addContext(ch.id); setContextMenuOpen(false) }}>
                  CH.{String(chapters.indexOf(ch) + 1).padStart(2, '0')} {ch.title}
                </div>
              ))}
              {worldviews.map((w) => (
                <div key={w.id} className="ap-ctx-item" onClick={() => { addContext(w.id); setContextMenuOpen(false) }}>
                  🌐 {w.name}
                </div>
              ))}
              {characters.map((c) => (
                <div key={c.id} className="ap-ctx-item" onClick={() => { addContext(c.id); setContextMenuOpen(false) }}>
                  👤 {c.name}
                </div>
              ))}
              {plots.map((p) => (
                <div key={p.id} className="ap-ctx-item" onClick={() => { addContext(p.id); setContextMenuOpen(false) }}>
                  📖 {p.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {tab === 'chat' ? (
          <div className="ap-messages">
            {!isConfigured && (
              <div className="ap-config-hint">
                <Icon name="settings" size={14} /> 请先在设置中配置 API 密钥
              </div>
            )}
            {currentChat?.messages.length === 0 && isConfigured && (
              <div className="ap-empty">开始与 AI 对话，获取创作灵感</div>
            )}
            {currentChat?.messages.map((msg) => (
              <div key={msg.id} className={`ap-msg ap-msg-${msg.role}`}>
                <div className="ap-msg-role">{msg.role === 'user' ? '你' : 'AI'}</div>
                <div className="ap-msg-content">{msg.content}</div>
              </div>
            ))}
            {isStreaming && streamingContent && (
              <div className="ap-msg ap-msg-assistant">
                <div className="ap-msg-role">AI</div>
                <div className="ap-msg-content">
                  {streamingContent}
                  <span className="ap-cursor">▌</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="ap-debug">
            <div className="ap-debug-toolbar">
              <span className="ap-debug-count">{requestGroups.length} 条请求</span>
              <button className="ap-debug-clear" onClick={clearDebugLog}>清除</button>
            </div>
            {requestGroups.length === 0 ? (
              <div className="ap-empty">
                发送消息后将记录请求详情
              </div>
            ) : (
              requestGroups.map((group) => (
                <div key={group.requestId} className="ap-debug-group">
                  <div
                    className="ap-debug-header"
                    onClick={() => setExpandedDebugId(expandedDebugId === group.requestId ? null : group.requestId)}
                  >
                    <span className={`ap-debug-status ${group.hasError ? 'error' : 'ok'}`} />
                    <span className="ap-debug-time">{formatTime(group.timestamp)}</span>
                    <span className="ap-debug-model">{group.model || '?'}</span>
                    <span className="ap-debug-duration">{group.duration ? `${group.duration}ms` : '...'}</span>
                    <span className="ap-debug-chevron">{expandedDebugId === group.requestId ? '▾' : '▸'}</span>
                  </div>
                  {expandedDebugId === group.requestId && (
                    <div className="ap-debug-detail">
                      <div className="ap-debug-section">
                        <div className="ap-debug-label">请求</div>
                        <pre className="ap-debug-pre">{JSON.stringify(group.requestData, null, 2)}</pre>
                      </div>
                      {group.chunks.length > 0 && (
                        <div className="ap-debug-section">
                          <div className="ap-debug-label">SSE 流 ({group.chunks.length} chunks)</div>
                          <pre className="ap-debug-pre">{group.chunks.join('')}</pre>
                        </div>
                      )}
                      {group.fullContent && (
                        <div className="ap-debug-section">
                          <div className="ap-debug-label">完整响应</div>
                          <pre className="ap-debug-pre">{group.fullContent}</pre>
                        </div>
                      )}
                      {group.error && (
                        <div className="ap-debug-section">
                          <div className="ap-debug-label">错误</div>
                          <pre className="ap-debug-pre ap-debug-error">{group.error}</pre>
                        </div>
                      )}
                      {group.usage && (
                        <div className="ap-debug-section">
                          <div className="ap-debug-label">Token 用量</div>
                          <span>输入: {group.usage.promptTokens} / 输出: {group.usage.completionTokens}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        <div className="ai-input-row">
          <input
            ref={inputRef}
            type="text"
            placeholder={isConfigured ? '输入消息与 AI 对话...' : '请先配置 API 密钥'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isConfigured}
          />
          {isStreaming ? (
            <button className="btn-send stop" onClick={stopStreaming}>停止</button>
          ) : (
            <button className="btn-send" onClick={handleSend} disabled={!input.trim() || !isConfigured}>发送</button>
          )}
        </div>
      </div>
    </div>
  )
}
