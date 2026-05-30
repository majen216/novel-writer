import { create } from 'zustand'
import type { Character, CharacterTag, CharacterRelationship } from '@/types'
import { characterService } from '@/services/characterService'
import { useNovelStore } from '@/stores/useNovelStore'

const CP_PRESET_TAGS = ['主角', '配角', '反派', '正道', '魔道', '散修', '人族', '妖族', '师尊', '剑修', '炼器师', '丹师', '阵法师', '体修']

const CP_REL_TYPES = ['师徒', '挚友', '恋人', '敌对', '同门', '家人', '仇敌', '主仆', '盟友', '陌生']

export { CP_PRESET_TAGS, CP_REL_TYPES }

interface CharacterState {
  characters: Character[]
  selectedId: string | null
  searchQuery: string
  tagFilter: string[]
  viewMode: 'grid' | 'relgraph'
  multiSelectIds: string[]
  loading: boolean
  tagSelectTargetId: string | null
  relAddOpenId: string | null
  drawerWorldId: string | null

  loadCharacters: (novelId: string) => Promise<void>
  select: (id: string | null) => void
  setSearch: (q: string) => void
  toggleTagFilter: (tag: string) => void
  setViewMode: (m: 'grid' | 'relgraph') => void
  toggleMultiSelect: (id: string) => void
  clearMultiSelect: () => void
  setTagSelectTargetId: (id: string | null) => void
  setRelAddOpenId: (id: string | null) => void
  setDrawerWorldId: (id: string | null) => void
  createCharacter: (data?: Partial<Character>) => Promise<Character>
  updateCharacter: (id: string, data: Partial<Character>) => Promise<void>
  deleteCharacter: (id: string) => Promise<void>
  batchDelete: (ids: string[]) => Promise<void>
  addTag: (id: string, tag: CharacterTag) => Promise<void>
  removeTag: (id: string, tagIndex: number) => Promise<void>
  addRelationship: (id: string, rel: CharacterRelationship) => Promise<void>
  removeRelationship: (id: string, relIndex: number) => Promise<void>
  addChapterLink: (id: string, chapterId: string) => Promise<void>
  removeChapterLink: (id: string, chapterId: string) => Promise<void>
  backToList: () => void
}

export const useCharacterStore = create<CharacterState>((set, get) => ({
  characters: [],
  selectedId: null,
  searchQuery: '',
  tagFilter: [],
  viewMode: 'grid',
  multiSelectIds: [],
  loading: false,
  tagSelectTargetId: null,
  relAddOpenId: null,
  drawerWorldId: null,

  loadCharacters: async (novelId) => {
    set({ loading: true })
    const data = await characterService.getAll(novelId)
    set({ characters: data, loading: false, selectedId: null, searchQuery: '', tagFilter: [], multiSelectIds: [] })
  },

  select: (id) => set({ selectedId: id, relAddOpenId: null }),

  setSearch: (q) => set({ searchQuery: q }),

  toggleTagFilter: (tag) =>
    set((s) => ({
      tagFilter: s.tagFilter.includes(tag)
        ? s.tagFilter.filter((t) => t !== tag)
        : [...s.tagFilter, tag],
    })),

  setViewMode: (m) => set({ viewMode: m, selectedId: null, multiSelectIds: [] }),

  toggleMultiSelect: (id) =>
    set((s) => ({
      multiSelectIds: s.multiSelectIds.includes(id)
        ? s.multiSelectIds.filter((i) => i !== id)
        : [...s.multiSelectIds, id],
    })),

  clearMultiSelect: () => set({ multiSelectIds: [] }),

  setTagSelectTargetId: (id) => set({ tagSelectTargetId: id }),

  setRelAddOpenId: (id) => set({ relAddOpenId: id }),

  setDrawerWorldId: (id) => set({ drawerWorldId: id }),

  createCharacter: async (data) => {
    const novelId = useNovelStore.getState().currentNovelId
    const item = await characterService.create({
      novelId,
      name: data?.name || '新角色',
      alias: data?.alias || '',
      appearance: data?.appearance || '',
      personality: data?.personality || '',
      background: data?.background || '',
      tags: data?.tags || [],
      status: data?.status || 'active',
      affiliation: data?.affiliation || '',
      realm: data?.realm || '',
      relationships: data?.relationships || [],
      chapterIds: data?.chapterIds || [],
      firstAppearChapterId: data?.firstAppearChapterId || null,
    })
    set((s) => ({ characters: [...s.characters, item], selectedId: item.id }))
    return item
  },

  updateCharacter: async (id, data) => {
    await characterService.update(id, data)
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, ...data } : c)),
    }))
  },

  deleteCharacter: async (id) => {
    await characterService.delete(id)
    set((s) => ({
      characters: s.characters
        .filter((c) => c.id !== id)
        .map((c) => ({
          ...c,
          relationships: (c.relationships || []).filter((r) => r.targetId !== id),
        })),
      selectedId: s.selectedId === id ? null : s.selectedId,
      multiSelectIds: s.multiSelectIds.filter((i) => i !== id),
    }))
  },

  batchDelete: async (ids) => {
    await characterService.batchDelete(ids)
    const idSet = new Set(ids)
    set((s) => ({
      characters: s.characters
        .filter((c) => !idSet.has(c.id))
        .map((c) => ({
          ...c,
          relationships: (c.relationships || []).filter((r) => !idSet.has(r.targetId)),
        })),
      selectedId: ids.includes(s.selectedId || '') ? null : s.selectedId,
      multiSelectIds: [],
    }))
  },

  addTag: async (id, tag) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch) return
    const tags = [...(ch.tags || []), tag]
    await characterService.update(id, { tags })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, tags } : c)),
    }))
  },

  removeTag: async (id, tagIndex) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch || !ch.tags) return
    const tags = [...ch.tags]
    tags.splice(tagIndex, 1)
    await characterService.update(id, { tags })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, tags } : c)),
    }))
  },

  addRelationship: async (id, rel) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch) return
    const relationships = [...(ch.relationships || []), rel]
    await characterService.update(id, { relationships })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, relationships } : c)),
      relAddOpenId: null,
    }))
  },

  removeRelationship: async (id, relIndex) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch || !ch.relationships) return
    const relationships = [...ch.relationships]
    relationships.splice(relIndex, 1)
    await characterService.update(id, { relationships })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, relationships } : c)),
    }))
  },

  addChapterLink: async (id, chapterId) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch) return
    const chapterIds = [...(ch.chapterIds || [])]
    if (!chapterIds.includes(chapterId)) chapterIds.push(chapterId)
    await characterService.update(id, { chapterIds })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, chapterIds } : c)),
    }))
  },

  removeChapterLink: async (id, chapterId) => {
    const ch = get().characters.find((c) => c.id === id)
    if (!ch || !ch.chapterIds) return
    const chapterIds = ch.chapterIds.filter((c) => c !== chapterId)
    await characterService.update(id, { chapterIds })
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, chapterIds } : c)),
    }))
  },

  backToList: () => set({ selectedId: null, relAddOpenId: null }),
}))
