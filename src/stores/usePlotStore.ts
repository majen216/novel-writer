import { create } from 'zustand'
import type { PlotPoint } from '@/types'
import * as plotService from '@/services/plotService'
import { useNovelStore } from '@/stores/useNovelStore'

interface PlotState {
  plots: PlotPoint[]
  selectedId: string | null
  searchQuery: string
  typeFilter: '' | 'main' | 'sub'
  statusFilter: '' | 'planned' | 'writing' | 'completed'
  viewMode: 'timeline' | 'character'
  characterFilter: string
  loading: boolean

  loadPlots: (novelId: string) => Promise<void>
  select: (id: string | null) => void
  setSearch: (q: string) => void
  setTypeFilter: (f: '' | 'main' | 'sub') => void
  setStatusFilter: (f: '' | 'planned' | 'writing' | 'completed') => void
  setViewMode: (m: 'timeline' | 'character') => void
  setCharacterFilter: (id: string) => void

  createPlot: (data?: Partial<PlotPoint>) => Promise<PlotPoint | null>
  updatePlot: (id: string, data: Partial<PlotPoint>) => Promise<void>
  deletePlot: (id: string) => Promise<void>
  batchDelete: (ids: string[]) => Promise<void>

  addTag: (id: string, tag: string) => Promise<void>
  removeTag: (id: string, tagIndex: number) => Promise<void>
  addCharacterLink: (id: string, charId: string) => Promise<void>
  removeCharacterLink: (id: string, charId: string) => Promise<void>
  addWorldLink: (id: string, worldId: string) => Promise<void>
  removeWorldLink: (id: string, worldId: string) => Promise<void>
  changeParent: (id: string, parentId: string | null) => Promise<void>
  addChapterLink: (id: string, chapterId: string) => Promise<void>
  removeChapterLink: (id: string, chapterId: string) => Promise<void>
}

export const usePlotStore = create<PlotState>((set, get) => ({
  plots: [],
  selectedId: null,
  searchQuery: '',
  typeFilter: '',
  statusFilter: '',
  viewMode: 'timeline',
  characterFilter: '',
  loading: false,

  loadPlots: async (novelId) => {
    set({ loading: true })
    const plots = await plotService.getAll(novelId)
    set({ plots, loading: false, selectedId: null, searchQuery: '', typeFilter: '', statusFilter: '', characterFilter: '' })
  },

  select: (id) => set({ selectedId: id }),
  setSearch: (q) => set({ searchQuery: q }),
  setTypeFilter: (f) => set({ typeFilter: f }),
  setStatusFilter: (f) => set({ statusFilter: f }),
  setViewMode: (m) => set({ viewMode: m }),
  setCharacterFilter: (id) => set({ characterFilter: id }),

  createPlot: async (data) => {
    const novelId = useNovelStore.getState().currentNovelId
    const plots = get().plots
    const maxOrder = plots.reduce((max, p) => (p.parentId === null && p.order > max ? p.order : max), 0)
    const item = await plotService.create({
      novelId,
      name: data?.name || '新剧情点',
      type: data?.type || 'main',
      parentId: data?.parentId || null,
      description: data?.description || '',
      detail: data?.detail || '',
      status: data?.status || 'planned',
      chapterId: data?.chapterId || null,
      timeLabel: data?.timeLabel || '',
      order: data?.order ?? maxOrder + 1,
      tags: data?.tags || [],
      linkedCharacterIds: data?.linkedCharacterIds || [],
      linkedWorldIds: data?.linkedWorldIds || [],
      foreshadowId: data?.foreshadowId || null,
      foreshadowStatus: data?.foreshadowStatus || 'none',
    })
    set((s) => ({ plots: [...s.plots, item], selectedId: item.id }))
    return item
  },

  updatePlot: async (id, data) => {
    await plotService.update(id, data)
    set((s) => ({
      plots: s.plots.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }))
  },

  deletePlot: async (id) => {
    await plotService.remove(id)
    set((s) => ({
      plots: s.plots
        .filter((p) => p.id !== id)
        .map((p) => (p.parentId === id ? { ...p, parentId: null } : p)),
      selectedId: s.selectedId === id ? null : s.selectedId,
    }))
  },

  batchDelete: async (ids) => {
    await plotService.batchDelete(ids)
    const idSet = new Set(ids)
    set((s) => ({
      plots: s.plots
        .filter((p) => !idSet.has(p.id))
        .map((p) => (idSet.has(p.parentId || '') ? { ...p, parentId: null } : p)),
      selectedId: idSet.has(s.selectedId || '') ? null : s.selectedId,
    }))
  },

  addTag: async (id, tag) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp || pp.tags.includes(tag)) return
    const tags = [...pp.tags, tag]
    await plotService.update(id, { tags })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, tags } : p)) }))
  },

  removeTag: async (id, tagIndex) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp) return
    const tags = pp.tags.filter((_, i) => i !== tagIndex)
    await plotService.update(id, { tags })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, tags } : p)) }))
  },

  addCharacterLink: async (id, charId) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp || pp.linkedCharacterIds.includes(charId)) return
    const linkedCharacterIds = [...pp.linkedCharacterIds, charId]
    await plotService.update(id, { linkedCharacterIds })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, linkedCharacterIds } : p)) }))
  },

  removeCharacterLink: async (id, charId) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp) return
    const linkedCharacterIds = pp.linkedCharacterIds.filter((c) => c !== charId)
    await plotService.update(id, { linkedCharacterIds })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, linkedCharacterIds } : p)) }))
  },

  addWorldLink: async (id, worldId) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp || pp.linkedWorldIds.includes(worldId)) return
    const linkedWorldIds = [...pp.linkedWorldIds, worldId]
    await plotService.update(id, { linkedWorldIds })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, linkedWorldIds } : p)) }))
  },

  removeWorldLink: async (id, worldId) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp) return
    const linkedWorldIds = pp.linkedWorldIds.filter((w) => w !== worldId)
    await plotService.update(id, { linkedWorldIds })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, linkedWorldIds } : p)) }))
  },

  changeParent: async (id, parentId) => {
    await plotService.update(id, { parentId })
    set((s) => ({
      plots: s.plots.map((p) => (p.id === id ? { ...p, parentId } : p)),
    }))
  },

  addChapterLink: async (id, chapterId) => {
    const pp = get().plots.find((p) => p.id === id)
    if (!pp || pp.chapterId === chapterId) return
    await plotService.update(id, { chapterId })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, chapterId } : p)) }))
  },

  removeChapterLink: async (id, _chapterId) => {
    await plotService.update(id, { chapterId: null })
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? { ...p, chapterId: null } : p)) }))
  },
}))
