export interface AiMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

export interface AiChat {
  id: string
  novelId: string
  title: string
  messages: AiMessage[]
  contextIds: string[]
  createdAt: number
  updatedAt: number
}
