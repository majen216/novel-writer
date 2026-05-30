import { create } from 'zustand'
import type { WorldSetting, TagConfig } from '@/types'
import { worldviewService } from '@/services/worldviewService'
import { tagService } from '@/services/tagService'
import { useNovelStore } from '@/stores/useNovelStore'

// 旧版预设标签映射（兼容CSS类名）
const TAG_CLASS_MAP: Record<string, string> = {
  '地理': 'tag-geography', '宗门': 'tag-sect', '法术': 'tag-spell',
  '种族': 'tag-race', '历史': 'tag-history', '经济': 'tag-economy',
  '政治': 'tag-politics', '规则': 'tag-rule', '遗迹': 'tag-ruins',
  '生物': 'tag-creature', '灵物': 'tag-spirit', '修为体系': 'tag-cultivation',
}

export function getTagClass(tagName: string): string {
  return TAG_CLASS_MAP[tagName] || 'tag-default'
}

export function getTagDotColor(tagName: string, tags?: TagConfig[]): string {
  // 优先从数据库标签配置中取颜色
  if (tags) {
    const found = tags.find((t) => t.name === tagName)
    if (found) return found.color
  }
  // 兼容旧版
  const cls = getTagClass(tagName)
  const map: Record<string, string> = {
    'tag-geography': 'var(--accent-mint)', 'tag-sect': 'var(--accent-lavender)',
    'tag-spell': 'var(--accent-sky)', 'tag-race': 'var(--accent-rose)',
    'tag-history': 'var(--accent-gold)', 'tag-economy': 'var(--accent-mint)',
    'tag-politics': 'var(--accent-lavender)', 'tag-rule': 'var(--accent-sky)',
    'tag-ruins': 'var(--accent-rose)', 'tag-creature': 'var(--accent-gold)',
    'tag-spirit': 'var(--accent-mint)', 'tag-cultivation': 'var(--accent-lavender)',
  }
  return map[cls] || 'var(--text-dim)'
}

interface WorldviewState {
  worldviews: WorldSetting[]
  tagConfigs: TagConfig[]
  selectedId: string | null
  searchQuery: string
  tagFilter: string[]
  viewMode: 'grid' | 'tree'
  multiSelectIds: string[]
  expandedTreeNodes: Record<string, boolean>
  tagAddOpen: boolean
  loading: boolean

  // Actions
  loadWorldviews: (novelId: string) => Promise<void>
  loadTagConfigs: (novelId: string) => Promise<void>
  select: (id: string | null) => void
  setSearch: (q: string) => void
  toggleTagFilter: (tag: string) => void
  setTagFilter: (tags: string[]) => void
  setViewMode: (m: 'grid' | 'tree') => void
  toggleMultiSelect: (id: string) => void
  clearMultiSelect: () => void
  toggleTreeNode: (id: string) => void
  setTagAddOpen: (open: boolean) => void
  createWorldview: (data?: Partial<WorldSetting>) => Promise<WorldSetting>
  updateWorldview: (id: string, data: Partial<WorldSetting>) => Promise<void>
  deleteWorldview: (id: string) => Promise<void>
  batchDelete: (ids: string[]) => Promise<void>
  addTag: (id: string, tagName: string) => Promise<void>
  removeTag: (id: string, tagIndex: number) => Promise<void>
  changeParent: (id: string, parentId: string | null) => Promise<void>
  addChapterLink: (id: string, chapterId: string) => Promise<void>
  removeChapterLink: (id: string, chapterId: string) => Promise<void>
  backToList: () => void
}

export const useWorldviewStore = create<WorldviewState>((set, get) => ({
  worldviews: [],
  tagConfigs: [],
  selectedId: null,
  searchQuery: '',
  tagFilter: [],
  viewMode: 'grid',
  multiSelectIds: [],
  expandedTreeNodes: {},
  tagAddOpen: false,
  loading: false,

  loadWorldviews: async (novelId) => {
    set({ loading: true })
    const data = await worldviewService.getAll(novelId)
    set({ worldviews: data, loading: false, selectedId: null, searchQuery: '', tagFilter: [], multiSelectIds: [] })
  },

  loadTagConfigs: async (novelId) => {
    const tags = await tagService.getAll(novelId)
    set({ tagConfigs: tags })
  },

  select: (id) => set({ selectedId: id, tagAddOpen: false }),

  setSearch: (q) => set({ searchQuery: q }),

  toggleTagFilter: (tag) =>
    set((s) => ({
      tagFilter: s.tagFilter.includes(tag)
        ? s.tagFilter.filter((t) => t !== tag)
        : [...s.tagFilter, tag],
    })),

  setTagFilter: (tags) => set({ tagFilter: tags }),

  setViewMode: (m) => set({ viewMode: m, selectedId: null, multiSelectIds: [] }),

  toggleMultiSelect: (id) =>
    set((s) => ({
      multiSelectIds: s.multiSelectIds.includes(id)
        ? s.multiSelectIds.filter((i) => i !== id)
        : [...s.multiSelectIds, id],
    })),

  clearMultiSelect: () => set({ multiSelectIds: [] }),

  toggleTreeNode: (id) =>
    set((s) => ({
      expandedTreeNodes: {
        ...s.expandedTreeNodes,
        [id]: s.expandedTreeNodes[id] === undefined ? false : !s.expandedTreeNodes[id],
      },
    })),

  setTagAddOpen: (open) => set({ tagAddOpen: open }),

  createWorldview: async (data) => {
    const novelId = useNovelStore.getState().currentNovelId
    const item = await worldviewService.create({
      novelId,
      name: data?.name || '新世界观设定',
      description: data?.description || '',
      tags: data?.tags || [],
      parentId: data?.parentId || null,
      chapterIds: data?.chapterIds || [],
    })
    set((s) => ({ worldviews: [...s.worldviews, item], selectedId: item.id }))
    return item
  },

  updateWorldview: async (id, data) => {
    await worldviewService.update(id, data)
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, ...data } : w)),
    }))
  },

  deleteWorldview: async (id) => {
    await worldviewService.delete(id)
    set((s) => ({
      worldviews: s.worldviews.filter((w) => w.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      multiSelectIds: s.multiSelectIds.filter((i) => i !== id),
    }))
  },

  batchDelete: async (ids) => {
    await worldviewService.batchDelete(ids)
    set((s) => ({
      worldviews: s.worldviews.filter((w) => !ids.includes(w.id)),
      selectedId: ids.includes(s.selectedId || '') ? null : s.selectedId,
      multiSelectIds: [],
    }))
  },

  addTag: async (id, tagName) => {
    const ws = get().worldviews.find((w) => w.id === id)
    if (!ws) return
    const tags = [...(ws.tags || [])]
    if (!tags.includes(tagName)) tags.push(tagName)
    await worldviewService.update(id, { tags })
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, tags } : w)),
      tagAddOpen: false,
    }))
  },

  removeTag: async (id, tagIndex) => {
    const ws = get().worldviews.find((w) => w.id === id)
    if (!ws || !ws.tags) return
    const tags = [...ws.tags]
    tags.splice(tagIndex, 1)
    await worldviewService.update(id, { tags })
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, tags } : w)),
    }))
  },

  changeParent: async (id, parentId) => {
    await worldviewService.update(id, { parentId })
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, parentId } : w)),
    }))
  },

  addChapterLink: async (id, chapterId) => {
    const ws = get().worldviews.find((w) => w.id === id)
    if (!ws) return
    const chapterIds = [...(ws.chapterIds || [])]
    if (!chapterIds.includes(chapterId)) chapterIds.push(chapterId)
    await worldviewService.update(id, { chapterIds })
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, chapterIds } : w)),
    }))
  },

  removeChapterLink: async (id, chapterId) => {
    const ws = get().worldviews.find((w) => w.id === id)
    if (!ws || !ws.chapterIds) return
    const chapterIds = ws.chapterIds.filter((c) => c !== chapterId)
    await worldviewService.update(id, { chapterIds })
    set((s) => ({
      worldviews: s.worldviews.map((w) => (w.id === id ? { ...w, chapterIds } : w)),
    }))
  },

  backToList: () => set({ selectedId: null }),
}))
