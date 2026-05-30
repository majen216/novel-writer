export interface WritingStyle {
  perspective: string
  tone: string
  proseStyle: string
  reference: string
  禁忌: string
}

export interface ApiConfig {
  baseUrl: string
  apiKey: string
  model: string
  modelCustom: string
  debugMode: boolean
  temperature: number
  maxTokens: number
  systemPrompt: string
  useCustomPrompt: boolean
  promptContinue: string
  promptRewrite: string
  promptExpand: string
  promptPolish: string
  writingStyle: WritingStyle
}
