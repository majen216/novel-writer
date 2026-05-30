import { useSettingsStore } from '@/stores/useSettingsStore'
import type { WorldSetting, Character, PlotPoint, WritingStyle } from '@/types'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface DebugLogEntry {
  id: string
  requestId: string
  timestamp: number
  type: 'request' | 'chunk' | 'done' | 'error'
  data: {
    url?: string
    model?: string
    messagesCount?: number
    body?: unknown
    chunk?: string
    content?: string
    usage?: { promptTokens: number; completionTokens: number }
    duration?: number
    statusCode?: number
    error?: string
  }
}

const SYSTEM_PROMPT = `你是一位专业的小说创作助手。你正在协助作者创作一部小说。
请根据提供的世界观、角色和剧情设定，生成符合小说风格的内容。
保持人物性格一致，遵循已建立的世界观规则。
输出要求：直接输出小说内容，不要添加任何解释、标注或元信息。`

const COMMAND_PROMPTS: Record<string, string> = {
  continue: `你是一位经验丰富的小说作者。请续写以下小说内容。

要求：
- 保持与前文完全一致的叙事风格、语气和人称
- 自然衔接前文最后一句，不要重复已有内容
- 保持人物性格的一致性，不要让角色做出不符合设定的行为
- 推进剧情发展，引入新的冲突或转折
- 适当使用环境描写、心理描写和对话来丰富内容
- 输出约500-800字的续写内容

前文内容：
{content}

请直接输出续写内容，不要添加任何解释或标注：`,

  rewrite: `你是一位经验丰富的小说编辑。请改写以下选中的小说文本。

要求：
- 保持核心情节和含义不变
- 优化文字表达，使语言更加精炼有力
- 增强画面感和沉浸感
- 修正可能存在的语病或表达不当之处
- 保持与上下文一致的叙事风格
- 改写后的篇幅应与原文相近

原文：
{selected}

请直接输出改写后的内容，不要添加任何解释或标注：`,

  expand: `你是一位擅长细节描写的小说作者。请扩写以下小说内容。

要求：
- 在保持核心情节不变的前提下，大幅丰富细节
- 增加环境描写：光线、声音、气味、温度等感官细节
- 增加心理描写：角色的内心活动、情感波动
- 增加动作描写：细化人物动作，使其更生动具体
- 适当扩展对话，让角色互动更加丰满
- 扩写后的篇幅应为原文的2-3倍

原文：
{selected}

请直接输出扩写后的内容，不要添加任何解释或标注：`,

  polish: `你是一位资深的文学编辑。请润色以下小说文本。

要求：
- 不改变原文的核心内容和情节走向
- 优化句式结构，使行文更加流畅自然
- 提升用词的精准度和文学性，避免口语化表达
- 增强节奏感：长短句搭配，快慢节奏交替
- 消除冗余和重复表达
- 保持原文的叙事风格和语气
- 润色后的篇幅应与原文相近

原文：
{selected}

请直接输出润色后的内容，不要添加任何解释或标注：`,
}

let debugLog: DebugLogEntry[] = []
let idCounter = 0

function nextId(): string {
  return `dl_${Date.now()}_${++idCounter}`
}

function addDebug(entry: Omit<DebugLogEntry, 'id' | 'timestamp'>): void {
  debugLog.push({
    ...entry,
    id: nextId(),
    timestamp: Date.now(),
  })
  if (debugLog.length > 500) {
    debugLog = debugLog.slice(-300)
  }
}

export function getDebugLog(): DebugLogEntry[] {
  return debugLog
}

export interface DebugGroup {
  requestId: string
  timestamp: number
  model?: string
  hasError: boolean
  duration?: number
  requestData?: unknown
  chunks: string[]
  fullContent?: string
  error?: string
  usage?: { promptTokens: number; completionTokens: number }
}

export function groupDebugByRequest(log: DebugLogEntry[]): DebugGroup[] {
  const map = new Map<string, DebugGroup>()
  for (const entry of log) {
    let group = map.get(entry.requestId)
    if (!group) {
      group = { requestId: entry.requestId, timestamp: entry.timestamp, hasError: false, chunks: [] }
      map.set(entry.requestId, group)
    }
    if (entry.type === 'request') {
      group.model = entry.data.model
      group.requestData = entry.data.body
    } else if (entry.type === 'chunk') {
      if (entry.data.chunk) group.chunks.push(entry.data.chunk)
    } else if (entry.type === 'done') {
      group.duration = entry.data.duration
      group.fullContent = entry.data.content
      group.usage = entry.data.usage
    } else if (entry.type === 'error') {
      group.hasError = true
      group.error = entry.data.error
      group.duration = entry.data.duration
    }
  }
  return Array.from(map.values()).reverse()
}

export function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

export function clearDebugLog(): void {
  debugLog = []
}

function getConfig() {
  const s = useSettingsStore.getState()
  return {
    baseUrl: s.baseUrl,
    apiKey: s.apiKey,
    model: s.model === 'custom' ? s.modelCustom : s.model,
    debugMode: s.debugMode,
    temperature: s.temperature,
    maxTokens: s.maxTokens,
    useCustomPrompt: s.useCustomPrompt,
    systemPrompt: s.systemPrompt,
  }
}

export async function chat(
  messages: ChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const config = getConfig()
  const requestId = nextId()
  const startTime = Date.now()

  const body = {
    model: config.model,
    messages,
    temperature: options?.temperature ?? config.temperature,
    max_tokens: options?.maxTokens ?? config.maxTokens,
    stream: false,
  }

  addDebug({
    requestId,
    type: 'request',
    data: {
      url: `${config.baseUrl}/chat/completions`,
      model: config.model,
      messagesCount: messages.length,
      body,
    },
  })

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),

    })

    if (!res.ok) {
      const errText = await res.text()
      addDebug({
        requestId,
        type: 'error',
        data: { statusCode: res.status, error: errText, duration: Date.now() - startTime },
      })
      throw new Error(`API error ${res.status}: ${errText}`)
    }

    const json = await res.json()
    const content = json.choices?.[0]?.message?.content ?? ''
    const usage = json.usage

    addDebug({
      requestId,
      type: 'done',
      data: {
        content,
        usage: usage ? { promptTokens: usage.prompt_tokens, completionTokens: usage.completion_tokens } : undefined,
        duration: Date.now() - startTime,
        statusCode: res.status,
      },
    })

    return content
  } catch (err) {
    addDebug({
      requestId,
      type: 'error',
      data: { error: String(err), duration: Date.now() - startTime },
    })
    throw err
  }
}

export async function chatStream(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  options?: { temperature?: number; maxTokens?: number; signal?: AbortSignal }
): Promise<string> {
  const config = getConfig()
  const requestId = nextId()
  const startTime = Date.now()

  const body = {
    model: config.model,
    messages,
    temperature: options?.temperature ?? config.temperature,
    max_tokens: options?.maxTokens ?? config.maxTokens,
    stream: true,
  }

  addDebug({
    requestId,
    type: 'request',
    data: {
      url: `${config.baseUrl}/chat/completions`,
      model: config.model,
      messagesCount: messages.length,
      body,
    },
  })

  let fullContent = ''

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: options?.signal,
    })

    if (!res.ok) {
      const errText = await res.text()
      addDebug({
        requestId,
        type: 'error',
        data: { statusCode: res.status, error: errText, duration: Date.now() - startTime },
      })
      throw new Error(`API error ${res.status}: ${errText}`)
    }

    const reader = res.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || trimmed === 'data: [DONE]') continue
        if (!trimmed.startsWith('data: ')) continue

        try {
          const json = JSON.parse(trimmed.slice(6))
          const delta = json.choices?.[0]?.delta?.content
          if (delta) {
            fullContent += delta
            onChunk(delta)
            addDebug({
              requestId,
              type: 'chunk',
              data: { chunk: delta, content: fullContent },
            })
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    addDebug({
      requestId,
      type: 'done',
      data: {
        content: fullContent,
        duration: Date.now() - startTime,
        statusCode: res.status,
      },
    })

    return fullContent
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      addDebug({
        requestId,
        type: 'done',
        data: { content: fullContent, duration: Date.now() - startTime },
      })
      return fullContent
    }
    addDebug({
      requestId,
      type: 'error',
      data: { error: String(err), duration: Date.now() - startTime },
    })
    throw err
  }
}

export function buildContextPrompt(context: {
  worldviews?: WorldSetting[]
  characters?: Character[]
  plots?: PlotPoint[]
  chapterContent?: string
}): string {
  const parts: string[] = []

  if (context.worldviews && context.worldviews.length > 0) {
    parts.push('【世界观设定】')
    for (const ws of context.worldviews) {
      parts.push(`- ${ws.name}：${ws.description || '暂无描述'}`)
    }
  }

  if (context.characters && context.characters.length > 0) {
    parts.push('【角色设定】')
    for (const ch of context.characters) {
      const fields = [ch.name]
      if (ch.alias) fields.push(`别名${ch.alias}`)
      if (ch.realm) fields.push(`${ch.realm}`)
      if (ch.affiliation) fields.push(`${ch.affiliation}`)
      if (ch.personality) fields.push(`性格：${ch.personality}`)
      parts.push(`- ${fields.join('，')}`)
    }
  }

  if (context.plots && context.plots.length > 0) {
    parts.push('【剧情线索】')
    for (const p of context.plots) {
      const typeLabel = p.type === 'main' ? '主线' : '支线'
      const statusLabel = p.status === 'completed' ? '已完成' : p.status === 'writing' ? '写作中' : '计划中'
      parts.push(`- ${p.name}（${typeLabel}·${statusLabel}）：${p.description || '暂无描述'}`)
    }
  }

  if (context.chapterContent) {
    parts.push('【当前章节内容】')
    parts.push(context.chapterContent.slice(-2000))
  }

  return parts.join('\n')
}

export function buildCommandMessages(
  command: string,
  selectedText: string,
  contextPrompt: string
): ChatMessage[] {
  const config = useSettingsStore.getState()
  const systemContent = config.useCustomPrompt && config.systemPrompt
    ? config.systemPrompt
    : SYSTEM_PROMPT

  const customPrompts: Record<string, string> = {
    continue: config.promptContinue,
    rewrite: config.promptRewrite,
    expand: config.promptExpand,
    polish: config.promptPolish,
  }
  const template = (customPrompts[command] && customPrompts[command].trim())
    || COMMAND_PROMPTS[command]
    || COMMAND_PROMPTS.expand
  const userContent = template
    .replace('{content}', contextPrompt)
    .replace('{selected}', selectedText || contextPrompt)

  const messages: ChatMessage[] = [
    { role: 'system', content: systemContent },
  ]

  if (contextPrompt && command !== 'continue') {
    messages.push({ role: 'system', content: contextPrompt })
  }

  messages.push({ role: 'user', content: userContent })

  return messages
}

export function buildChatMessages(
  userMessage: string,
  contextPrompt: string,
  history: ChatMessage[]
): ChatMessage[] {
  const config = useSettingsStore.getState()
  const systemContent = config.useCustomPrompt && config.systemPrompt
    ? config.systemPrompt
    : SYSTEM_PROMPT

  const messages: ChatMessage[] = [
    { role: 'system', content: systemContent },
  ]

  if (contextPrompt) {
    messages.push({ role: 'system', content: contextPrompt })
  }

  for (const msg of history.slice(-10)) {
    messages.push(msg)
  }

  messages.push({ role: 'user', content: userMessage })

  return messages
}

export function buildChapterPrompt(context: {
  style: WritingStyle
  worldviews: WorldSetting[]
  characters: Character[]
  plots: PlotPoint[]
  plotPoints: string[]
  prevChapterSummary?: string
}): ChatMessage[] {
  const parts: string[] = []

  const perspectiveMap: Record<string, string> = {
    'first': '第一人称',
    'third-limited': '第三人称有限视角',
    'third-omniscient': '第三人称全知视角',
    'multi': '多视角切换',
  }
  const toneMap: Record<string, string> = {
    'serious': '严肃',
    'humorous': '幽默',
    'dark': '暗黑',
    'lyrical': '抒情',
    'passionate': '热血',
    'elegant': '淡雅',
  }
  const proseMap: Record<string, string> = {
    'concise': '简洁',
    'detailed': '细腻',
    'poetic': '诗意',
    'plain': '白描',
    'ornate': '华丽',
  }

  const s = context.style
  parts.push('【文风设定】')
  parts.push(`- 叙事视角：${perspectiveMap[s.perspective] || s.perspective}`)
  parts.push(`- 语调：${toneMap[s.tone] || s.tone}`)
  parts.push(`- 文笔风格：${proseMap[s.proseStyle] || s.proseStyle}`)
  if (s.reference) parts.push(`- 参考风格：${s.reference}`)
  if (s.禁忌) parts.push(`- 禁忌：${s.禁忌}`)

  if (context.worldviews.length > 0) {
    parts.push('')
    parts.push('【世界观设定】')
    for (const ws of context.worldviews) {
      parts.push(`- ${ws.name}：${ws.description || '暂无描述'}`)
    }
  }

  if (context.characters.length > 0) {
    parts.push('')
    parts.push('【角色设定】')
    for (const ch of context.characters) {
      const fields = [ch.name]
      if (ch.alias) fields.push(`别名${ch.alias}`)
      if (ch.realm) fields.push(`${ch.realm}`)
      if (ch.affiliation) fields.push(`${ch.affiliation}`)
      if (ch.personality) fields.push(`性格：${ch.personality}`)
      if (ch.background) fields.push(`背景：${ch.background}`)
      parts.push(`- ${fields.join('，')}`)
    }
  }

  if (context.plots.length > 0) {
    parts.push('')
    parts.push('【剧情线索】')
    for (const p of context.plots) {
      const typeLabel = p.type === 'main' ? '主线' : '支线'
      const statusLabel = p.status === 'completed' ? '已完成' : p.status === 'writing' ? '写作中' : '计划中'
      parts.push(`- ${p.name}（${typeLabel}·${statusLabel}）：${p.description || '暂无描述'}`)
    }
  }

  if (context.prevChapterSummary) {
    parts.push('')
    parts.push('【上一章摘要】')
    parts.push(context.prevChapterSummary.slice(-1000))
  }

  if (context.plotPoints.length > 0) {
    parts.push('')
    parts.push('【本章剧情要点】')
    context.plotPoints.forEach((point, i) => {
      parts.push(`${i + 1}. ${point}`)
    })
  }

  const systemContent = `你是一位专业的小说作者。请根据提供的文风设定、世界观、角色和剧情要点，创作一章小说内容。

要求：
- 严格遵循文风设定中的叙事视角、语调和文笔风格
- 每个剧情要点都必须在文中得到体现
- 角色的行为和对话必须符合其设定
- 自然过渡各要点，不要生硬拼接
- 输出约2000-3000字的小说正文
- 不要输出任何解释、标注或元信息`

  const userContent = parts.join('\n') + '\n\n请根据以上设定和要点，创作本章内容。'

  return [
    { role: 'system', content: systemContent },
    { role: 'user', content: userContent },
  ]
}

export function buildOutlinePrompt(context: {
  style: WritingStyle
  worldviews: WorldSetting[]
  characters: Character[]
  plots: PlotPoint[]
  plotPoints: string[]
  prevChapterSummary?: string
}): ChatMessage[] {
  const messages = buildChapterPrompt(context)

  messages[0].content = `你是一位专业的小说大纲撰写者。请根据提供的文风设定、世界观、角色和剧情要点，为这一章撰写详细大纲。

要求：
- 每个剧情要点扩展为2-3句场景描述
- 包含关键对话的方向（不需要写完整对话）
- 标注场景转换和环境描写建议
- 输出格式为编号列表，每个要点一段
- 不要输出正文，只输出大纲`

  messages[messages.length - 1].content = messages[messages.length - 1].content.replace(
    '创作本章内容。',
    '撰写本章的详细大纲。'
  )

  return messages
}
