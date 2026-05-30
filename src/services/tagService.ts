import { db } from './db'
import type { TagConfig } from '@/types'
import { genId } from '@/utils/id'

export const tagService = {
  async getAll(novelId: string): Promise<TagConfig[]> {
    return db.tags.where('novelId').equals(novelId).sortBy('order')
  },

  async create(data: Omit<TagConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<TagConfig> {
    const now = Date.now()
    const item: TagConfig = { ...data, id: genId(), createdAt: now, updatedAt: now }
    await db.tags.add(item)
    return item
  },

  async update(id: string, data: Partial<TagConfig>): Promise<void> {
    await db.tags.update(id, { ...data, updatedAt: Date.now() })
  },

  async delete(id: string): Promise<void> {
    await db.tags.delete(id)
  },

  async seedDefaults(novelId: string): Promise<void> {
    const count = await db.tags.where('novelId').equals(novelId).count()
    if (count > 0) return
    const now = Date.now()
    const DEFAULT_TAGS: Omit<TagConfig, 'id' | 'createdAt' | 'updatedAt'>[] = [
      { novelId, name: '地理', color: '#6ee7b7', group: '地理', order: 1 },
      { novelId, name: '遗迹', color: '#e8888a', group: '地理', order: 2 },
      { novelId, name: '宗门', color: '#a78bfa', group: '势力', order: 3 },
      { novelId, name: '政治', color: '#a78bfa', group: '势力', order: 4 },
      { novelId, name: '法术', color: '#7dd3fc', group: '体系', order: 5 },
      { novelId, name: '修为体系', color: '#a78bfa', group: '体系', order: 6 },
      { novelId, name: '规则', color: '#7dd3fc', group: '体系', order: 7 },
      { novelId, name: '灵物', color: '#6ee7b7', group: '体系', order: 8 },
      { novelId, name: '种族', color: '#e8888a', group: '其他', order: 9 },
      { novelId, name: '生物', color: '#d4a853', group: '其他', order: 10 },
      { novelId, name: '历史', color: '#d4a853', group: '其他', order: 11 },
      { novelId, name: '经济', color: '#6ee7b7', group: '其他', order: 12 },
    ]
    const items = DEFAULT_TAGS.map((t) => ({ ...t, id: genId(), createdAt: now, updatedAt: now }))
    await db.tags.bulkAdd(items)
  },

  getColorByName(name: string, tags: TagConfig[]): string {
    return tags.find((t) => t.name === name)?.color || '#9893a8'
  },

  getClassByName(name: string): string {
    const map: Record<string, string> = {
      '地理': 'tag-geography', '宗门': 'tag-sect', '法术': 'tag-spell',
      '种族': 'tag-race', '历史': 'tag-history', '经济': 'tag-economy',
      '政治': 'tag-politics', '规则': 'tag-rule', '遗迹': 'tag-ruins',
      '生物': 'tag-creature', '灵物': 'tag-spirit', '修为体系': 'tag-cultivation',
    }
    return map[name] || 'tag-default'
  },
}
