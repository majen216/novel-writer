import { db } from './db'
import type { Chapter } from '@/types'
import { genId } from '@/utils/id'

export async function getAllChapters(novelId: string): Promise<Chapter[]> {
  return db.chapters.where('novelId').equals(novelId).sortBy('order')
}

export async function createChapter(novelId: string): Promise<Chapter> {
  const chapters = await getAllChapters(novelId)
  const maxOrder = chapters.length > 0 ? chapters[chapters.length - 1].order : 0
  const chapter: Chapter = {
    id: genId(),
    novelId,
    title: '未命名章节',
    content: '',
    status: 'draft',
    order: maxOrder + 1,
    wordCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    plotPoints: [],
    styleOverride: null,
  }
  await db.chapters.add(chapter)
  return chapter
}

export async function updateChapter(id: string, data: Partial<Chapter>): Promise<void> {
  await db.chapters.update(id, { ...data, updatedAt: Date.now() })
}

export async function deleteChapter(id: string): Promise<void> {
  await db.transaction('rw', [db.chapters, db.worldviews, db.characters, db.plots], async () => {
    const worldviews = await db.worldviews.toArray()
    await Promise.all(
      worldviews
        .filter((ws) => ws.chapterIds?.includes(id))
        .map((ws) =>
          db.worldviews.update(ws.id, { chapterIds: ws.chapterIds.filter((cid) => cid !== id) })
        )
    )

    const characters = await db.characters.toArray()
    await Promise.all(
      characters
        .filter((ch) => ch.chapterIds?.includes(id) || ch.firstAppearChapterId === id)
        .map((ch) =>
          db.characters.update(ch.id, {
            ...(ch.chapterIds?.includes(id)
              ? { chapterIds: ch.chapterIds.filter((cid) => cid !== id) }
              : {}),
            ...(ch.firstAppearChapterId === id ? { firstAppearChapterId: null } : {}),
          })
        )
    )

    const plots = await db.plots.toArray()
    await Promise.all(
      plots
        .filter((pp) => pp.chapterId === id)
        .map((pp) => db.plots.update(pp.id, { chapterId: null }))
    )

    await db.chapters.delete(id)
  })
}

export async function reorderChapters(novelId: string, orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.chapters, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.chapters.update(orderedIds[i], { order: i + 1 })
    }
  })
}
