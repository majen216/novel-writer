import { useState } from 'react'
import { Icon } from '@/components/ui'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { getDebugLog, clearDebugLog, groupDebugByRequest, formatTime } from '@/services/aiService'
import { MODEL_OPTIONS, DEFAULT_SYSTEM_PROMPT, DEFAULT_PROMPTS } from '@/constants/ai'

type APTab = 'api' | 'params' | 'prompts' | 'style' | 'debug'

export function AIPage() {
  const config = useSettingsStore()
  const update = useSettingsStore((s) => s.update)
  const testConnection = useSettingsStore((s) => s.testConnection)

  const [tab, setTab] = useState<APTab>('api')

  const [baseUrl, setBaseUrl] = useState(config.baseUrl)
  const [apiKey, setApiKey] = useState(config.apiKey)
  const [model, setModel] = useState(config.model)
  const [modelCustom, setModelCustom] = useState(config.modelCustom)
  const [debugMode, setDebugMode] = useState(config.debugMode)

  const [temperature, setTemperature] = useState(config.temperature)
  const [maxTokens, setMaxTokens] = useState(config.maxTokens)
  const [useCustomPrompt, setUseCustomPrompt] = useState(config.useCustomPrompt)
  const [systemPrompt, setSystemPrompt] = useState(config.systemPrompt || DEFAULT_SYSTEM_PROMPT)

  const [promptContinue, setPromptContinue] = useState(config.promptContinue)
  const [promptRewrite, setPromptRewrite] = useState(config.promptRewrite)
  const [promptExpand, setPromptExpand] = useState(config.promptExpand)
  const [promptPolish, setPromptPolish] = useState(config.promptPolish)

  const [wsPerspective, setWsPerspective] = useState(config.writingStyle?.perspective || 'third-limited')
  const [wsTone, setWsTone] = useState(config.writingStyle?.tone || 'serious')
  const [wsProseStyle, setWsProseStyle] = useState(config.writingStyle?.proseStyle || 'detailed')
  const [wsReference, setWsReference] = useState(config.writingStyle?.reference || '')
  const [ws禁忌, setWs禁忌] = useState(config.writingStyle?.禁忌 || '')

  const [showKey, setShowKey] = useState(false)
  const [testState, setTestState] = useState<'idle' | 'testing' | 'success' | 'fail'>('idle')
  const [expandedPrompt, setExpandedPrompt] = useState<string | null>(null)
  const [expandedDebugId, setExpandedDebugId] = useState<string | null>(null)

  const isConfigured = useSettingsStore((s) => s.isConfigured)
  const currentModel = useSettingsStore((s) => s.model)

  const handleSave = () => {
    update({
      baseUrl, apiKey, model, modelCustom, debugMode,
      temperature, maxTokens, useCustomPrompt,
      systemPrompt: useCustomPrompt ? systemPrompt : '',
      promptContinue, promptRewrite, promptExpand, promptPolish,
      writingStyle: {
        perspective: wsPerspective,
        tone: wsTone,
        proseStyle: wsProseStyle,
        reference: wsReference,
        禁忌: ws禁忌,
      },
    })
  }

  const handleTest = async () => {
    update({ baseUrl, apiKey, model, modelCustom })
    setTestState('testing')
    const ok = await testConnection()
    setTestState(ok ? 'success' : 'fail')
    setTimeout(() => setTestState('idle'), 3000)
  }

  const handleResetParams = () => {
    setTemperature(0.7)
    setMaxTokens(2048)
    setUseCustomPrompt(false)
    setSystemPrompt(DEFAULT_SYSTEM_PROMPT)
  }

  const handleResetPrompts = () => {
    setPromptContinue('')
    setPromptRewrite('')
    setPromptExpand('')
    setPromptPolish('')
  }

  const handleResetStyle = () => {
    setWsPerspective('third-limited')
    setWsTone('serious')
    setWsProseStyle('detailed')
    setWsReference('')
    setWs禁忌('')
  }

  const promptFields = [
    { key: 'continue', label: '续写', desc: '从当前内容末尾继续创作', placeholder: DEFAULT_PROMPTS.continue, value: promptContinue, setter: setPromptContinue },
    { key: 'rewrite', label: '改写', desc: '改写选中文本，优化表达', placeholder: DEFAULT_PROMPTS.rewrite, value: promptRewrite, setter: setPromptRewrite },
    { key: 'expand', label: '扩写', desc: '扩写选中文本，丰富细节', placeholder: DEFAULT_PROMPTS.expand, value: promptExpand, setter: setPromptExpand },
    { key: 'polish', label: '润色', desc: '润色选中文本，提升文学性', placeholder: DEFAULT_PROMPTS.polish, value: promptPolish, setter: setPromptPolish },
  ]

  const debugLog = getDebugLog()
  const requestGroups = groupDebugByRequest(debugLog)

  const tabs: { key: APTab; label: string; icon: string }[] = [
    { key: 'api', label: 'API 配置', icon: 'zap' },
    { key: 'params', label: 'AI 参数', icon: 'settings' },
    { key: 'prompts', label: '提示词', icon: 'book' },
    { key: 'style', label: '文风', icon: 'pen-tool' },
    { key: 'debug', label: '调试', icon: 'search' },
  ]

  return (
    <div className="ai-page">
      <div className="ap-stats">
        <div className="aps-item">
          <span className={`aps-dot ${isConfigured ? 'on' : 'off'}`} />
          <span className="aps-text">{isConfigured ? '已连接' : '未配置'}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">模型</span>
          <span className="aps-value">{currentModel === 'custom' ? config.modelCustom : currentModel}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">Temperature</span>
          <span className="aps-value">{config.temperature}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">最大输出</span>
          <span className="aps-value">{config.maxTokens}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">视角</span>
          <span className="aps-value">{({ 'first': '第一人称', 'third-limited': '第三人称有限', 'third-omniscient': '第三人称全知', 'multi': '多视角' } as Record<string,string>)[config.writingStyle?.perspective || 'third-limited']}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">语调</span>
          <span className="aps-value">{({ 'serious': '严肃', 'humorous': '幽默', 'dark': '暗黑', 'lyrical': '抒情', 'passionate': '热血', 'elegant': '淡雅' } as Record<string,string>)[config.writingStyle?.tone || 'serious']}</span>
        </div>
        <div className="aps-item">
          <span className="aps-label">Debug</span>
          <span className={`aps-value ${config.debugMode ? 'on' : 'off'}`}>{config.debugMode ? '开启' : '关闭'}</span>
        </div>
      </div>

      <div className="ap-toolbar">
        <div className="ap-tabs">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={tab === t.key ? 'active' : ''}
              onClick={() => setTab(t.key)}
            >
              <Icon name={t.icon} size={14} />
              {t.label}
            </button>
          ))}
        </div>
        <div className="ap-toolbar-actions">
          {tab === 'api' && (
            <button
              className={`ap-test-btn${testState === 'success' ? ' success' : ''}${testState === 'fail' ? ' fail' : ''}`}
              onClick={handleTest}
              disabled={testState === 'testing'}
            >
              {testState === 'testing' ? '测试中...' : testState === 'success' ? '连接成功' : testState === 'fail' ? '连接失败' : '测试连接'}
            </button>
          )}
          <button className="ap-save-btn" onClick={handleSave}>保存设置</button>
        </div>
      </div>

      <div className="ap-content">
        {tab === 'api' && (
          <div className="ap-form">
            <div className="ap-section">
              <div className="ap-label">API 端点</div>
              <input className="ap-input" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.deepseek.com" />
            </div>
            <div className="ap-section">
              <div className="ap-label">API 密钥</div>
              <div className="ap-key-row">
                <input className="ap-input" type={showKey ? 'text' : 'password'} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." />
                <button className="ap-key-toggle" onClick={() => setShowKey(!showKey)}>
                  <Icon name={showKey ? 'x' : 'search'} size={14} />
                </button>
              </div>
            </div>
            <div className="ap-section">
              <div className="ap-label">模型</div>
              <select className="ap-select" value={model} onChange={(e) => setModel(e.target.value)}>
                {MODEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {model === 'custom' && (
                <input className="ap-input" style={{ marginTop: 8 }} value={modelCustom} onChange={(e) => setModelCustom(e.target.value)} placeholder="自定义模型名称" />
              )}
            </div>
            <div className="ap-section">
              <label className="ap-checkbox">
                <input type="checkbox" checked={debugMode} onChange={(e) => setDebugMode(e.target.checked)} />
                <span>Debug 模式</span>
                <span className="ap-checkbox-hint">记录完整的请求/响应日志</span>
              </label>
            </div>
          </div>
        )}

        {tab === 'params' && (
          <div className="ap-form">
            <div className="ap-section">
              <div className="ap-label">
                Temperature
                <span className="ap-label-value">{temperature.toFixed(1)}</span>
              </div>
              <input type="range" className="ap-range" min="0" max="2" step="0.1" value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} />
              <div className="ap-range-labels">
                <span>精确</span>
                <span>创意</span>
              </div>
            </div>
            <div className="ap-section">
              <div className="ap-label">
                最大输出长度
                <span className="ap-label-value">{maxTokens}</span>
              </div>
              <input type="range" className="ap-range" min="256" max="8192" step="256" value={maxTokens} onChange={(e) => setMaxTokens(parseInt(e.target.value))} />
              <div className="ap-range-labels">
                <span>256</span>
                <span>8192</span>
              </div>
            </div>
            <div className="ap-section">
              <label className="ap-checkbox">
                <input type="checkbox" checked={useCustomPrompt} onChange={(e) => setUseCustomPrompt(e.target.checked)} />
                <span>自定义系统提示词</span>
                <span className="ap-checkbox-hint">覆盖默认的 AI 角色设定</span>
              </label>
            </div>
            {useCustomPrompt && (
              <div className="ap-section">
                <div className="ap-label">系统提示词</div>
                <textarea className="ap-textarea" value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} rows={8} placeholder={DEFAULT_SYSTEM_PROMPT} />
              </div>
            )}
            <div className="ap-section">
              <button className="ap-reset-btn" onClick={handleResetParams}>恢复默认参数</button>
            </div>
          </div>
        )}

        {tab === 'prompts' && (
          <div className="ap-form">
            <div className="ap-prompt-hint">
              自定义各功能的提示词模板。留空则使用默认模板。
              可用变量：{'{content}'} = 上下文内容，{'{selected}'} = 选中文本
            </div>
            {promptFields.map((field) => (
              <div key={field.key} className="ap-prompt-card">
                <div className="apc-header" onClick={() => setExpandedPrompt(expandedPrompt === field.key ? null : field.key)}>
                  <div className="apc-info">
                    <span className="apc-name">{field.label}</span>
                    <span className="apc-desc">{field.desc}</span>
                  </div>
                  <div className="apc-right">
                    <span className={`apc-badge ${field.value ? 'custom' : 'default'}`}>
                      {field.value ? '自定义' : '默认'}
                    </span>
                    <span className="apc-chevron">{expandedPrompt === field.key ? '▾' : '▸'}</span>
                  </div>
                </div>
                {expandedPrompt === field.key && (
                  <div className="apc-body">
                    <textarea
                      className="ap-textarea ap-textarea-prompt"
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      rows={10}
                      placeholder={field.placeholder}
                    />
                    <div className="apc-footer">
                      <span className="apc-vars">变量：{'{content}'} {'{selected}'}</span>
                      {field.value && (
                        <button className="apc-reset" onClick={() => field.setter('')}>恢复默认</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div className="ap-section">
              <button className="ap-reset-btn" onClick={handleResetPrompts}>全部恢复默认</button>
            </div>
          </div>
        )}

        {tab === 'style' && (
          <div className="ap-form">
            <div className="ap-style-hint">
              文风设定将应用于所有章节的AI生成。你也可以在章节规划中临时覆盖这些设定。
            </div>
            <div className="ap-section">
              <div className="ap-label">叙事视角</div>
              <select className="ap-select" value={wsPerspective} onChange={(e) => setWsPerspective(e.target.value)}>
                <option value="first">第一人称</option>
                <option value="third-limited">第三人称有限视角</option>
                <option value="third-omniscient">第三人称全知视角</option>
                <option value="multi">多视角切换</option>
              </select>
            </div>
            <div className="ap-section">
              <div className="ap-label">语调</div>
              <select className="ap-select" value={wsTone} onChange={(e) => setWsTone(e.target.value)}>
                <option value="serious">严肃</option>
                <option value="humorous">幽默</option>
                <option value="dark">暗黑</option>
                <option value="lyrical">抒情</option>
                <option value="passionate">热血</option>
                <option value="elegant">淡雅</option>
              </select>
            </div>
            <div className="ap-section">
              <div className="ap-label">文笔风格</div>
              <select className="ap-select" value={wsProseStyle} onChange={(e) => setWsProseStyle(e.target.value)}>
                <option value="concise">简洁</option>
                <option value="detailed">细腻</option>
                <option value="poetic">诗意</option>
                <option value="plain">白描</option>
                <option value="ornate">华丽</option>
              </select>
            </div>
            <div className="ap-section">
              <div className="ap-label">参考风格</div>
              <textarea className="ap-textarea" value={wsReference} onChange={(e) => setWsReference(e.target.value)} rows={3} placeholder="描述你想要模仿的写作风格，例如：类似猫腻的文风，注重内心独白和反转" />
            </div>
            <div className="ap-section">
              <div className="ap-label">禁忌事项</div>
              <textarea className="ap-textarea" value={ws禁忌} onChange={(e) => setWs禁忌(e.target.value)} rows={3} placeholder="AI绝对不能做的事，例如：不要使用现代网络用语，不要出现OOC" />
            </div>
            <div className="ap-section">
              <button className="ap-reset-btn" onClick={handleResetStyle}>恢复默认文风</button>
            </div>
          </div>
        )}

        {tab === 'debug' && (
          <div className="ap-form">
            <div className="ap-debug-header">
              <label className="ap-checkbox">
                <input type="checkbox" checked={debugMode} onChange={(e) => setDebugMode(e.target.checked)} />
                <span>Debug 模式</span>
                <span className="ap-checkbox-hint">开启后记录完整的请求/响应日志</span>
              </label>
              <button className="ap-debug-clear" onClick={() => { clearDebugLog(); setExpandedDebugId(null) }}>清除日志</button>
            </div>
            {!debugMode && (
              <div className="ap-debug-off">
                <div className="ap-debug-off-text">Debug 模式未开启，请求体仅记录 messages 摘要</div>
                <button className="ap-debug-enable" onClick={() => setDebugMode(true)}>开启 Debug 模式</button>
              </div>
            )}
            {requestGroups.length === 0 ? (
              <div className="ap-debug-empty">发送消息后将记录请求详情</div>
            ) : (
              <div className="ap-debug-list">
                {requestGroups.map((group) => (
                  <div key={group.requestId} className="apd-group">
                    <div className="apd-header" onClick={() => setExpandedDebugId(expandedDebugId === group.requestId ? null : group.requestId)}>
                      <span className={`apd-status ${group.hasError ? 'error' : 'ok'}`} />
                      <span className="apd-time">{formatTime(group.timestamp)}</span>
                      <span className="apd-model">{group.model || '?'}</span>
                      <span className="apd-duration">{group.duration ? `${group.duration}ms` : '...'}</span>
                      <span className="apd-chevron">{expandedDebugId === group.requestId ? '▾' : '▸'}</span>
                    </div>
                    {expandedDebugId === group.requestId && (
                      <div className="apd-detail">
                        {group.requestData && (
                          <div className="apd-section">
                            <div className="apd-label">请求体</div>
                            <pre className="apd-pre">{JSON.stringify(group.requestData, null, 2)}</pre>
                          </div>
                        )}
                        {group.chunks.length > 0 && (
                          <div className="apd-section">
                            <div className="apd-label">SSE 流 ({group.chunks.length} chunks)</div>
                            <pre className="apd-pre">{group.chunks.join('')}</pre>
                          </div>
                        )}
                        {group.fullContent && (
                          <div className="apd-section">
                            <div className="apd-label">完整响应</div>
                            <pre className="apd-pre">{group.fullContent}</pre>
                          </div>
                        )}
                        {group.error && (
                          <div className="apd-section">
                            <div className="apd-label">错误</div>
                            <pre className="apd-pre apd-error">{group.error}</pre>
                          </div>
                        )}
                        {group.usage && (
                          <div className="apd-section">
                            <div className="apd-label">Token 用量</div>
                            <span className="apd-usage">输入: {group.usage.promptTokens} / 输出: {group.usage.completionTokens}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
