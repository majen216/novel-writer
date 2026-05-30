import { create } from 'zustand'
import type { AiChat, AiMessage, WorldSetting, Character, PlotPoint } from '@/types'
import {
  chatStream,
  buildContextPrompt, buildCommandMessages, buildChatMessages,
  getDebugLog, clearDebugLog,
  type ChatMessage, type DebugLogEntry,
} from '@/services/aiService'
import { db } from '@/services/db'
import { genId } from '@/utils/id'
import { useNovelStore } from '@/stores/useNovelStore'

export type AICommand = 'continue' | 'rewrite' | 'expand' | 'polish'

export interface CommandContext {
  selectedText?: string
  chapterContent?: string
  worldviews?: WorldSetting[]
  characters?: Character[]
  plots?: PlotPoint[]
}

interface AIState {
  chats: AiChat[]
  currentChatId: string | null
  isStreaming: boolean
  streamingContent: string
  contextIds: string[]
  abortController: AbortController | null

  loadChats: (novelId: string) => Promise<void>
  createChat: (contextIds?: string[]) => Promise<AiChat>
  selectChat: (id: string | null) => void
  sendMessage: (content: string, contextPrompt?: string) => Promise<void>
  stopStreaming: () => void
  setContext: (ids: string[]) => void
  addContext: (id: string) => void
  removeContext: (id: string) => void
  deleteChat: (id: string) => Promise<void>
  executeCommand: (command: AICommand, context: CommandContext) => Promise<string>
  getDebugLog: () => DebugLogEntry[]
  clearDebugLog: () => void
}

export const useAIStore = create<AIState>((set, get) => ({
  chats: [],
  currentChatId: null,
  isStreaming: false,
  streamingContent: '',
  contextIds: [],
  abortController: null,

  loadChats: async (novelId) => {
    const chats = await db.aiChats.where('novelId').equals(novelId).toArray()
    set({ chats, currentChatId: null })
  },

  createChat: async (contextIds?) => {
    const novelId = useNovelStore.getState().currentNovelId
    const chat: AiChat = {
      id: genId(),
      novelId,
      title: '新对话',
      messages: [],
      contextIds: contextIds || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    await db.aiChats.add(chat)
    set((s) => ({ chats: [...s.chats, chat], currentChatId: chat.id }))
    return chat
  },

  selectChat: (id) => {
    set({ currentChatId: id })
  },

  sendMessage: async (content: string, contextPrompt?: string) => {
    const state = get()
    let chatId = state.currentChatId
    let currentChat = state.chats.find((c) => c.id === chatId)

    if (!currentChat) {
      currentChat = await get().createChat(state.contextIds.length > 0 ? state.contextIds : undefined)
      chatId = currentChat.id
    }

    const userMsg: AiMessage = {
      id: genId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }

    const updatedMessages = [...currentChat.messages, userMsg]
    await db.aiChats.update(chatId!, {
      messages: updatedMessages,
      updatedAt: Date.now(),
      title: currentChat.messages.length === 0 ? content.slice(0, 20) : currentChat.title,
    })

    set((s) => ({
      chats: s.chats.map((c) =>
        c.id === chatId ? { ...c, messages: updatedMessages, title: currentChat!.messages.length === 0 ? content.slice(0, 20) : c.title } : c
      ),
    }))

    const history: ChatMessage[] = updatedMessages.map((m) => ({
      role: m.role as ChatMessage['role'],
      content: m.content,
    }))

    const messages = buildChatMessages(content, contextPrompt || '', history)

    const abortController = new AbortController()
    set({ isStreaming: true, streamingContent: '', abortController })

    try {
      const fullContent = await chatStream(
        messages,
        (chunk) => {
          set((s) => ({ streamingContent: s.streamingContent + chunk }))
        },
        { signal: abortController.signal }
      )

      const assistantMsg: AiMessage = {
        id: genId(),
        role: 'assistant',
        content: fullContent,
        timestamp: Date.now(),
      }

      const finalMessages = [...updatedMessages, assistantMsg]
      await db.aiChats.update(chatId!, {
        messages: finalMessages,
        updatedAt: Date.now(),
      })

      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === chatId ? { ...c, messages: finalMessages } : c
        ),
        isStreaming: false,
        streamingContent: '',
        abortController: null,
      }))
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const errorMsg: AiMessage = {
          id: genId(),
          role: 'assistant',
          content: `[错误] ${String(err)}`,
          timestamp: Date.now(),
        }
        const finalMessages = [...updatedMessages, errorMsg]
        await db.aiChats.update(chatId!, {
          messages: finalMessages,
          updatedAt: Date.now(),
        })
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id === chatId ? { ...c, messages: finalMessages } : c
          ),
        }))
      }
      set({ isStreaming: false, streamingContent: '', abortController: null })
    }
  },

  stopStreaming: () => {
    const { abortController } = get()
    if (abortController) {
      abortController.abort()
    }
  },

  setContext: (ids) => set({ contextIds: ids }),

  addContext: (id) => set((s) => ({
    contextIds: s.contextIds.includes(id) ? s.contextIds : [...s.contextIds, id],
  })),

  removeContext: (id) => set((s) => ({
    contextIds: s.contextIds.filter((i) => i !== id),
  })),

  deleteChat: async (id) => {
    await db.aiChats.delete(id)
    set((s) => ({
      chats: s.chats.filter((c) => c.id !== id),
      currentChatId: s.currentChatId === id ? null : s.currentChatId,
    }))
  },

  executeCommand: async (command: AICommand, context: CommandContext) => {
    const contextPrompt = buildContextPrompt(context)
    const messages = buildCommandMessages(command, context.selectedText || '', contextPrompt)

    const abortController = new AbortController()
    set({ isStreaming: true, streamingContent: '', abortController })

    try {
      const fullContent = await chatStream(
        messages,
        (chunk) => {
          set((s) => ({ streamingContent: s.streamingContent + chunk }))
        },
        { signal: abortController.signal }
      )

      set({ isStreaming: false, streamingContent: '', abortController: null })
      return fullContent
    } catch (err) {
      set({ isStreaming: false, streamingContent: '', abortController: null })
      throw err
    }
  },

  getDebugLog: () => getDebugLog(),

  clearDebugLog: () => {
    clearDebugLog()
    set({})
  },
}))
