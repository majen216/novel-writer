import { create } from 'zustand'
import type { Chapter } from '@/types'
import * as chapterService from '@/services/chapterService'
import { wordCount } from '@/utils/wordCount'
import { useWorldviewStore } from '@/stores/useWorldviewStore'
import { useCharacterStore } from '@/stores/useCharacterStore'
import { usePlotStore } from '@/stores/usePlotStore'
import { useNovelStore } from '@/stores/useNovelStore'

interface ChapterState {
  chapters: Chapter[]
  currentId: string | null
  isEditing: boolean
  isDirty: boolean
  saveStatus: 'idle' | 'saving' | 'saved'
  loadChapters: (novelId: string) => Promise<void>
  selectChapter: (id: string | null) => void
  setEditing: (v: boolean) => void
  setDirty: (v: boolean) => void
  createChapter: () => Promise<Chapter | null>
  updateChapter: (id: string, data: Partial<Chapter>) => Promise<void>
  updateCurrentContent: (title: string, content: string) => Promise<void>
  deleteChapter: (id: string) => Promise<void>
  getCurrentChapter: () => Chapter | undefined
}

export const useChapterStore = create<ChapterState>((set, get) => ({
  chapters: [],
  currentId: null,
  isEditing: false,
  isDirty: false,
  saveStatus: 'idle',

  loadChapters: async (novelId) => {
    const chapters = await chapterService.getAllChapters(novelId)
    set({ chapters, currentId: null, isEditing: false, isDirty: false, saveStatus: 'idle' })
    if (chapters.length > 0) {
      set({ currentId: chapters[0].id })
    }
  },

  selectChapter: (id) => {
    const state = get()
    if (state.isEditing && state.isDirty) {
      const ch = state.chapters.find(c => c.id === state.currentId)
      if (ch) {
        chapterService.updateChapter(ch.id, { title: ch.title, content: ch.content, wordCount: ch.wordCount })
      }
    }
    set({ currentId: id, isEditing: false, isDirty: false, saveStatus: 'idle' })
  },

  setEditing: (v) => set({ isEditing: v, isDirty: false, saveStatus: 'idle' }),
  setDirty: (v) => set({ isDirty: v }),

  createChapter: async () => {
    const novelId = useNovelStore.getState().currentNovelId
    const ch = await chapterService.createChapter(novelId)
    set((s) => ({ chapters: [...s.chapters, ch], currentId: ch.id, isEditing: true, isDirty: false }))
    return ch
  },

  updateChapter: async (id, data) => {
    const wc = data.content !== undefined ? wordCount(data.content) : undefined
    const updateData = { ...data, ...(wc !== undefined ? { wordCount: wc } : {}) }
    await chapterService.updateChapter(id, updateData)
    set((s) => ({
      chapters: s.chapters.map(c => c.id === id ? { ...c, ...updateData } : c),
      isDirty: false,
    }))
  },

  updateCurrentContent: async (title, content) => {
    const { currentId } = get()
    if (!currentId) return
    const wc = wordCount(content)
    set({ saveStatus: 'saving' })
    await chapterService.updateChapter(currentId, { title, content, wordCount: wc })
    set((s) => ({
      chapters: s.chapters.map(c => c.id === currentId ? { ...c, title, content, wordCount: wc } : c),
      saveStatus: 'saved',
      isDirty: false,
    }))
  },

  deleteChapter: async (id) => {
    await chapterService.deleteChapter(id)
    useWorldviewStore.getState().set((s: any) => ({
      worldviews: s.worldviews.map((ws: any) =>
        ws.chapterIds?.includes(id)
          ? { ...ws, chapterIds: ws.chapterIds.filter((cid: string) => cid !== id) }
          : ws
      ),
    }))
    useCharacterStore.getState().set((s: any) => ({
      characters: s.characters.map((ch: any) => ({
        ...ch,
        ...(ch.chapterIds?.includes(id)
          ? { chapterIds: ch.chapterIds.filter((cid: string) => cid !== id) }
          : {}),
        ...(ch.firstAppearChapterId === id ? { firstAppearChapterId: null } : {}),
      })),
    }))
    usePlotStore.getState().set((s: any) => ({
      plots: s.plots.map((pp: any) =>
        pp.chapterId === id ? { ...pp, chapterId: null } : pp
      ),
    }))
    set((s) => {
      const chapters = s.chapters.filter(c => c.id !== id)
      const currentId = s.currentId === id ? (chapters[0]?.id ?? null) : s.currentId
      return { chapters, currentId, isEditing: false, isDirty: false }
    })
  },

  getCurrentChapter: () => {
    const { chapters, currentId } = get()
    return chapters.find(c => c.id === currentId)
  },
}))
