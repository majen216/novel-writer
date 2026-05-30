import { create } from 'zustand'
import type { Novel, Genre } from '@/types'
import { novelService } from '@/services/novelService'
import { worldviewService } from '@/services/worldviewService'
import { characterService } from '@/services/characterService'
import * as plotService from '@/services/plotService'
import { tagService } from '@/services/tagService'
import { useChapterStore } from '@/stores/useChapterStore'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useAIStore } from '@/stores/useAIStore'

const STORAGE_KEY = 'currentNovelId'

interface NovelState {
  novels: Novel[]
  currentNovelId: string
  loading: boolean

  loadNovels: () => Promise<void>
  createNovel: (name: string, genre: Genre, description?: string, customGenre?: string) => Promise<string>
  deleteNovel: (id: string) => Promise<void>
  updateNovel: (id: string, data: Partial<Novel>) => Promise<void>
  switchNovel: (id: string) => Promise<void>
  getCurrentNovel: () => Novel | undefined
}

export const useNovelStore = create<NovelState>((set, get) => ({
  novels: [],
  currentNovelId: 'default',
  loading: true,

  loadNovels: async () => {
    set({ loading: true })
    const novel = await novelService.seedDefault()
    const novels = await novelService.getAll()

    let currentId = localStorage.getItem(STORAGE_KEY) || novel.id
    if (!novels.find((n) => n.id === currentId)) {
      currentId = novel.id
    }
    localStorage.setItem(STORAGE_KEY, currentId)

    set({ novels, currentNovelId: currentId })

    await loadNovelData(currentId)
    set({ loading: false })
  },

  createNovel: async (name, genre, description, customGenre) => {
    const novel = await novelService.create(name, genre, description, customGenre)
    set((s) => ({ novels: [...s.novels, novel] }))
    return novel.id
  },

  deleteNovel: async (id) => {
    await novelService.delete(id)
    const novels = await novelService.getAll()
    let currentId = get().currentNovelId
    if (currentId === id) {
      currentId = novels[0]?.id || 'default'
      if (!novels.find((n) => n.id === currentId)) {
        const newNovel = await novelService.seedDefault()
        currentId = newNovel.id
        const allNovels = await novelService.getAll()
        set({ novels: allNovels, currentNovelId: currentId })
      } else {
        set({ novels, currentNovelId: currentId })
      }
      localStorage.setItem(STORAGE_KEY, currentId)
      await loadNovelData(currentId)
    } else {
      set({ novels })
    }
  },

  updateNovel: async (id, data) => {
    await novelService.update(id, data)
    set((s) => ({
      novels: s.novels.map((n) => (n.id === id ? { ...n, ...data } : n)),
    }))
  },

  switchNovel: async (id) => {
    set({ currentNovelId: id })
    localStorage.setItem(STORAGE_KEY, id)
    await loadNovelData(id)
  },

  getCurrentNovel: () => {
    const { novels, currentNovelId } = get()
    return novels.find((n) => n.id === currentNovelId)
  },
}))

async function loadNovelData(novelId: string) {
  await worldviewService.seedTestData(novelId)
  await characterService.seedTestData(novelId)
  await plotService.seedTestData(novelId)
  await tagService.seedDefaults(novelId)

  await Promise.all([
    useChapterStore.getState().loadChapters(novelId),
    useWorldviewStore.getState().loadWorldviews(novelId),
    useWorldviewStore.getState().loadTagConfigs(novelId),
    useCharacterStore.getState().loadCharacters(novelId),
    usePlotStore.getState().loadPlots(novelId),
    useAIStore.getState().loadChats(novelId),
  ])
}
