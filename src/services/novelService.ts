import { db } from './db'
import type { Novel, Genre } from '@/types'
import { genId } from '@/utils/id'
import { GENRE_PRESET_TAGS } from '@/constants/genres'

export const novelService = {
  async getAll(): Promise<Novel[]> {
    return db.novels.toArray()
  },

  async getById(id: string): Promise<Novel | undefined> {
    return db.novels.get(id)
  },

  async create(name: string, genre: Genre, description = '', customGenre?: string): Promise<Novel> {
    const now = Date.now()
    const novel: Novel = {
      id: genId(),
      name,
      description,
      genre,
      customGenre: genre === 'custom' ? customGenre : undefined,
      createdAt: now,
      updatedAt: now,
    }
    await db.novels.add(novel)
    await seedPresetTags(novel.id, genre)
    return novel
  },

  async update(id: string, data: Partial<Novel>): Promise<void> {
    await db.novels.update(id, { ...data, updatedAt: Date.now() })
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.novels, db.chapters, db.worldviews, db.characters, db.plots, db.aiChats, db.tags], async () => {
      await db.chapters.where('novelId').equals(id).delete()
      await db.worldviews.where('novelId').equals(id).delete()
      await db.characters.where('novelId').equals(id).delete()
      await db.plots.where('novelId').equals(id).delete()
      await db.aiChats.where('novelId').equals(id).delete()
      await db.tags.where('novelId').equals(id).delete()
      await db.novels.delete(id)
    })
  },

  async seedDefault(): Promise<Novel> {
    const count = await db.novels.count()
    if (count > 0) {
      const existing = await db.novels.get('default')
      if (existing) return existing
    }
    const now = Date.now()
    const novel: Novel = {
      id: 'default',
      name: '修真之路',
      description: '一个少年的修真之旅',
      genre: 'xuanhuan',
      createdAt: now,
      updatedAt: now,
    }
    await db.novels.add(novel)
    return novel
  },
}

async function seedPresetTags(novelId: string, genre: Genre): Promise<void> {
  const presets = GENRE_PRESET_TAGS[genre]
  if (!presets) return
  const now = Date.now()
  const allTags = [
    ...presets.worldview.map((t, i) => ({ ...t, id: genId(), novelId, order: i + 1, createdAt: now, updatedAt: now })),
    ...presets.character.map((t, i) => ({ ...t, id: genId(), novelId, order: i + 101, createdAt: now, updatedAt: now })),
    ...presets.plot.map((t, i) => ({ ...t, id: genId(), novelId, order: i + 201, createdAt: now, updatedAt: now })),
  ]
  await db.tags.bulkAdd(allTags)
}
