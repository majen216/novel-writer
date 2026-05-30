import Dexie, { type EntityTable } from 'dexie'
import type { Novel, Chapter, WorldSetting, Character, PlotPoint, AiChat, TagConfig } from '@/types'

const db = new Dexie('NovelWriterDB') as Dexie & {
  novels: EntityTable<Novel, 'id'>
  chapters: EntityTable<Chapter, 'id'>
  worldviews: EntityTable<WorldSetting, 'id'>
  characters: EntityTable<Character, 'id'>
  plots: EntityTable<PlotPoint, 'id'>
  aiChats: EntityTable<AiChat, 'id'>
  tags: EntityTable<TagConfig, 'id'>
}

db.version(1).stores({
  novels: 'id, name',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
})

db.version(2).stores({
  novels: 'id, name',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
  tags: 'id, group, order',
})

db.version(3).stores({
  novels: 'id, name',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
  tags: 'id, group, order',
}).upgrade((tx) => {
  return tx.table('characters').toCollection().modify((ch: any) => {
    if ('firstAppearChapter' in ch) {
      ch.firstAppearChapterId = null
      delete ch.firstAppearChapter
    }
  })
})

db.version(4).stores({
  novels: 'id, name',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
  tags: 'id, group, order',
}).upgrade((tx) => {
  return tx.table('plots').toCollection().modify((pp: any) => {
    if ('foreshadowResolvedId' in pp) {
      pp.foreshadowId = pp.foreshadowResolvedId || null
      pp.foreshadowStatus = 'none'
      delete pp.foreshadowResolvedId
    }
  })
})

db.version(5).stores({
  novels: 'id, name',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
  tags: 'id, group, order',
}).upgrade((tx) => {
  return tx.table('chapters').toCollection().modify((ch: any) => {
    if (!('plotPoints' in ch)) {
      ch.plotPoints = []
    }
    if (!('styleOverride' in ch)) {
      ch.styleOverride = null
    }
  })
})

db.version(6).stores({
  novels: 'id, name, genre',
  chapters: 'id, novelId, order, status',
  worldviews: 'id, novelId, parentId',
  characters: 'id, novelId, status',
  plots: 'id, novelId, type, parentId, order, status',
  aiChats: 'id, novelId',
  tags: 'id, novelId, group, order',
}).upgrade(async (tx) => {
  await tx.table('novels').toCollection().modify((n: any) => {
    if (!('genre' in n)) {
      n.genre = 'xuanhuan'
    }
  })
  await tx.table('tags').toCollection().modify((t: any) => {
    if (!('novelId' in t)) {
      t.novelId = 'default'
    }
  })
})

export { db }
