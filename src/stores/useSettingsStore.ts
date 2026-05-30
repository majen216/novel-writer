import { create } from 'zustand'
import type { ApiConfig } from '@/types'

const STORAGE_KEY = 'novel_writer_api_config'

const defaultConfig: ApiConfig = {
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-v4-flash',
  modelCustom: '',
  debugMode: false,
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: '',
  useCustomPrompt: false,
  promptContinue: '',
  promptRewrite: '',
  promptExpand: '',
  promptPolish: '',
  writingStyle: {
    perspective: 'third-limited',
    tone: 'serious',
    proseStyle: 'detailed',
    reference: '',
    禁忌: '',
  },
}

function loadConfig(): ApiConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...defaultConfig, ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return defaultConfig
}

interface SettingsState extends ApiConfig {
  isConfigured: boolean
  update: (config: Partial<ApiConfig>) => void
  testConnection: () => Promise<boolean>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...loadConfig(),
  isConfigured: !!loadConfig().apiKey,
  update: (config) => {
    const next = { ...get(), ...config }
    const { isConfigured, update, testConnection, ...raw } = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw))
    set({ ...config, isConfigured: !!(config.apiKey ?? get().apiKey) })
  },
  testConnection: async () => {
    const { baseUrl, apiKey, model, modelCustom } = get()
    const modelName = model === 'custom' ? modelCustom : model
    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 1,
        }),
      })
      return res.ok
    } catch {
      return false
    }
  },
}))
