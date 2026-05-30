import { db } from './db'
import type { PlotPoint } from '@/types'

export async function getAll(novelId: string): Promise<PlotPoint[]> {
  return db.plots.where('novelId').equals(novelId).sortBy('order')
}

export async function create(data: Omit<PlotPoint, 'id' | 'createdAt' | 'updatedAt'>): Promise<PlotPoint> {
  const now = Date.now()
  const id = `pp_${now}_${Math.random().toString(36).slice(2, 8)}`
  const item: PlotPoint = { ...data, id, createdAt: now, updatedAt: now }
  await db.plots.add(item)
  return item
}

export async function update(id: string, data: Partial<PlotPoint>): Promise<void> {
  await db.plots.update(id, { ...data, updatedAt: Date.now() })
}

export async function remove(id: string): Promise<void> {
  await db.plots.delete(id)
  const children = await db.plots.where('parentId').equals(id).toArray()
  await Promise.all(children.map((c) => db.plots.update(c.id, { parentId: null })))
}

export async function batchDelete(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  await db.plots.bulkDelete(ids)
  await db.plots.where('parentId').anyOf(ids).modify({ parentId: null })
}

export async function reorder(id: string, newOrder: number): Promise<void> {
  await db.plots.update(id, { order: newOrder, updatedAt: Date.now() })
}

export async function seedTestData(novelId: string): Promise<void> {
  const c = await db.plots.where('novelId').equals(novelId).count()
  if (c > 0) return
  const now = Date.now()
  const items: PlotPoint[] = [
    {
      id: 'pp1', novelId, name: '玉佩觉醒', type: 'main', parentId: null,
      description: '林玄在柳河村意外获得上古玉佩传承，踏上修真之路',
      detail: '十五岁的林玄在村后山洞中发现一枚古朴玉佩，触碰后玉佩发出强光，一股庞大信息涌入脑海...',
      status: 'completed', chapterId: null, timeLabel: '修仙第一年 春', order: 1,
      tags: ['开篇', '伏笔'], linkedCharacterIds: ['ch1'], linkedWorldIds: ['ws1'],
      foreshadowId: null, foreshadowStatus: 'planted', createdAt: now, updatedAt: now,
    },
    {
      id: 'pp2', novelId, name: '拜入青云', type: 'main', parentId: null,
      description: '林玄通过青云仙宗入门考核，成为青云真人关门弟子',
      detail: '林玄凭借玉佩传承的功法，在考核中一鸣惊人，被青云真人亲自收为弟子...',
      status: 'completed', chapterId: null, timeLabel: '修仙第一年 夏', order: 2,
      tags: ['修炼'], linkedCharacterIds: ['ch1', 'ch3'], linkedWorldIds: ['ws1'],
      foreshadowId: null, foreshadowStatus: 'none', createdAt: now, updatedAt: now,
    },
    {
      id: 'pp3', novelId, name: '冰心初遇', type: 'sub', parentId: 'pp2',
      description: '林玄在宗门历练中首次遭遇白霜，两人因争夺灵药而冲突',
      detail: '在幽冥谷的历练中，林玄与白霜同时发现千年冰莲，一场争夺由此展开...',
      status: 'writing', chapterId: null, timeLabel: '修仙第一年 秋', order: 3,
      tags: ['转折', '情感'], linkedCharacterIds: ['ch1', 'ch2'], linkedWorldIds: [],
      foreshadowId: null, foreshadowStatus: 'none', createdAt: now, updatedAt: now,
    },
    {
      id: 'pp4', novelId, name: '冥渊之祸', type: 'main', parentId: null,
      description: '冥渊势力暗中渗透青云仙宗，引发宗门危机',
      detail: '一系列诡异事件在宗门内发生，弟子失踪、灵脉异动...',
      status: 'planned', chapterId: null, timeLabel: '修仙第二年 春', order: 4,
      tags: ['高潮', '伏笔'], linkedCharacterIds: ['ch1', 'ch4'], linkedWorldIds: ['ws2'],
      foreshadowId: 'pp1', foreshadowStatus: 'planted', createdAt: now, updatedAt: now,
    },
    {
      id: 'pp5', novelId, name: '玉佩真相', type: 'main', parentId: 'pp4',
      description: '玉佩的真正来历被揭开，与上古大战有关',
      detail: '青云真人告知林玄，玉佩乃是上古大战中陨落的大能遗物...',
      status: 'planned', chapterId: null, timeLabel: '修仙第二年 夏', order: 5,
      tags: ['揭秘'], linkedCharacterIds: ['ch1', 'ch3'], linkedWorldIds: ['ws3'],
      foreshadowId: 'pp1', foreshadowStatus: 'resolved', createdAt: now, updatedAt: now,
    },
  ]
  await db.plots.bulkAdd(items)
}
