import { db } from './db'
import type { WorldSetting } from '@/types'
import { genId } from '@/utils/id'

export const worldviewService = {
  async getAll(novelId: string): Promise<WorldSetting[]> {
    return db.worldviews.where('novelId').equals(novelId).toArray()
  },

  async create(data: Omit<WorldSetting, 'id' | 'createdAt' | 'updatedAt'>): Promise<WorldSetting> {
    const now = Date.now()
    const item: WorldSetting = {
      ...data,
      id: genId(),
      createdAt: now,
      updatedAt: now,
    }
    await db.worldviews.add(item)
    return item
  },

  async update(id: string, data: Partial<WorldSetting>): Promise<void> {
    await db.worldviews.update(id, { ...data, updatedAt: Date.now() })
  },

  async delete(id: string): Promise<void> {
    const children = await db.worldviews.where('parentId').equals(id).toArray()
    await Promise.all(children.map(c => db.worldviews.update(c.id, { parentId: null })))
    await db.worldviews.delete(id)
  },

  async batchDelete(ids: string[]): Promise<void> {
    const children = await db.worldviews.where('parentId').anyOf(ids).toArray()
    await Promise.all(children.map(c => db.worldviews.update(c.id, { parentId: null })))
    await db.worldviews.bulkDelete(ids)
  },

  async seedTestData(novelId: string): Promise<void> {
    const count = await db.worldviews.where('novelId').equals(novelId).count()
    if (count > 0) return

    const now = Date.now()
    const items: WorldSetting[] = [
      { id: 'ws5', novelId, name: '东域修真界', description: '东域为修真界正道势力最为集中的区域，以青云仙宗为正道之首，与魔渊势力长期对峙。', tags: ['地理', '正道'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws1', novelId, name: '青云仙宗', description: '东域正道第一宗门，主修青云剑诀，以"剑心通明"为立派之基。掌门青云真人修为已至元婴后期。', tags: ['宗门', '正道'], parentId: 'ws5', chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws6', novelId, name: '青云剑诀', description: '青云仙宗镇派剑法，共分九重境界。修炼至极致可领悟"剑心通明"，以心驭剑，万剑归宗。', tags: ['法术', '剑道'], parentId: 'ws1', chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws7', novelId, name: '剑心通明', description: '青云剑诀的至高境界，修炼者可达到心剑合一的状态，以意念驭剑，攻防一体。林玄在秘境中偶得传承后领悟第一重。', tags: ['法术', '剑道'], parentId: 'ws1', chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws8', novelId, name: '魔渊', description: '东域魔道势力的根基所在，位于东域极北之地。魔主冥渊以此为据点，意图打开九幽之门。', tags: ['宗门', '魔道'], parentId: 'ws5', chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws2', novelId, name: '灵脉体系', description: '天地灵气汇聚成脉，分九品。柳河村属"绝灵之地"，而青云山脉则是上品灵脉所在。', tags: ['规则', '地理'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws3', novelId, name: '九幽秘境', description: '上古遗迹，每三百年开启一次，藏有飞升之秘。入口位于东域与北域交界处。', tags: ['遗迹'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws4', novelId, name: '天劫体系', description: '修士突破大境界时引动天劫，分为雷劫、心魔劫、轮回劫三种。渡劫成功则飞升，失败则身死道消。', tags: ['规则', '修为体系'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws9', novelId, name: '丹道体系', description: '修真界炼丹之道，分为凡丹、灵丹、仙丹三阶。丹师以丹炉为器，灵药为引，炼制可助修为突破的丹药。', tags: ['法术', '灵物'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
      { id: 'ws10', novelId, name: '修为境界', description: '修真界共分九大境界：练气、筑基、金丹、元婴、化神、合体、大乘、渡劫、飞升。每个大境界又分初期、中期、后期、大圆满四个小阶段。', tags: ['修为体系', '规则'], parentId: null, chapterIds: [], createdAt: now, updatedAt: now },
    ]
    await db.worldviews.bulkAdd(items)
  },
}
