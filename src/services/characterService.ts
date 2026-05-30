import { db } from './db'
import type { Character } from '@/types'
import { genId } from '@/utils/id'

export const characterService = {
  async getAll(novelId: string): Promise<Character[]> {
    return db.characters.where('novelId').equals(novelId).toArray()
  },

  async create(data: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>): Promise<Character> {
    const now = Date.now()
    const item: Character = { ...data, id: genId(), createdAt: now, updatedAt: now }
    await db.characters.add(item)
    return item
  },

  async update(id: string, data: Partial<Character>): Promise<void> {
    await db.characters.update(id, { ...data, updatedAt: Date.now() })
  },

  async delete(id: string): Promise<void> {
    const allChars = await db.characters.toArray()
    await Promise.all(
      allChars
        .filter((c) => c.id !== id && c.relationships?.some((r) => r.targetId === id))
        .map((c) =>
          db.characters.update(c.id, {
            relationships: c.relationships.filter((r) => r.targetId !== id),
          })
        )
    )
    await db.characters.delete(id)
  },

  async batchDelete(ids: string[]): Promise<void> {
    const allChars = await db.characters.toArray()
    await Promise.all(
      allChars
        .filter((c) => !ids.includes(c.id) && c.relationships?.some((r) => ids.includes(r.targetId)))
        .map((c) =>
          db.characters.update(c.id, {
            relationships: c.relationships.filter((r) => !ids.includes(r.targetId)),
          })
        )
    )
    await db.characters.bulkDelete(ids)
  },

  async seedTestData(novelId: string): Promise<void> {
    const count = await db.characters.where('novelId').equals(novelId).count()
    if (count > 0) return
    const now = Date.now()
    const items: Character[] = [
      {
        id: 'ch1', novelId, name: '林玄', alias: '剑心少年',
        appearance: '黑发黑瞳，身形修长，左腕有一道剑痕印记',
        personality: '坚韧内敛，天赋惊人，面对强敌从不退缩，但对亲近之人温柔细腻',
        background: '柳河村孤儿，自幼与爷爷相依为命。十五岁时意外获得上古玉佩传承，踏上修真之路。',
        tags: [{ name: '主角', type: 'preset' }, { name: '青云仙宗', type: 'worldview', worldId: 'ws1' }],
        status: 'active', affiliation: '青云仙宗', realm: '筑基后期',
        relationships: [
          { targetId: 'ch2', type: '恋人', description: '亦敌亦友，逐渐产生情愫' },
          { targetId: 'ch3', type: '师徒', description: '青云真人收林玄为关门弟子' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch2', novelId, name: '白霜', alias: '冰心仙子',
        appearance: '银发如瀑，冰蓝双眸，肌肤胜雪',
        personality: '冷若冰霜，实则温柔，内心渴望自由',
        background: '北域冰宫传人，自幼修炼冰心诀，被安排与魔渊联姻。',
        tags: [{ name: '配角', type: 'preset' }, { name: '灵脉体系', type: 'worldview', worldId: 'ws2' }],
        status: 'active', affiliation: '北域冰宫', realm: '筑基大圆满',
        relationships: [
          { targetId: 'ch1', type: '恋人', description: '与林玄从对手到知己' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch3', novelId, name: '青云真人', alias: '正道之首',
        appearance: '白发长须，仙风道骨，目光深邃',
        personality: '慈祥但严厉，深谋远虑，为正道大义可牺牲一切',
        background: '青云仙宗掌门，修为元婴后期，曾参与三百年前封印九幽秘境之战。',
        tags: [{ name: '配角', type: 'preset' }, { name: '青云仙宗', type: 'worldview', worldId: 'ws1' }],
        status: 'active', affiliation: '青云仙宗', realm: '元婴后期',
        relationships: [
          { targetId: 'ch1', type: '师徒', description: '收林玄为关门弟子' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch4', novelId, name: '冥渊', alias: '魔主',
        appearance: '黑袍覆身，面容隐于暗影，双目猩红',
        personality: '冷酷无情，野心勃勃，信奉弱肉强食',
        background: '魔渊之主，修炼九幽魔功至化境，意图打开九幽之门颠覆修真界。',
        tags: [{ name: '反派', type: 'preset' }, { name: '魔渊', type: 'worldview', worldId: 'ws8' }],
        status: 'active', affiliation: '魔渊', realm: '化神初期',
        relationships: [],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch5', novelId, name: '苏瑶', alias: '丹仙',
        appearance: '青衣素裙，发间插着一支碧玉簪',
        personality: '温婉聪慧，痴迷丹道，不善战斗但医术精湛',
        background: '散修出身，偶然获得上古丹方，成为修真界最年轻的丹道大师。',
        tags: [{ name: '配角', type: 'preset' }, { name: '丹道体系', type: 'worldview', worldId: 'ws9' }],
        status: 'active', affiliation: '散修', realm: '金丹初期',
        relationships: [
          { targetId: 'ch1', type: '盟友', description: '多次为林玄炼丹疗伤' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch6', novelId, name: '柳随风', alias: '',
        appearance: '面容平凡，毫不起眼',
        personality: '谨小慎微，善于察言观色',
        background: '柳河村猎户之子，林玄的儿时玩伴。林玄离去后独自守护村庄。',
        tags: [{ name: '配角', type: 'preset' }, { name: '同乡', type: 'custom' }],
        status: 'left', affiliation: '', realm: '',
        relationships: [
          { targetId: 'ch1', type: '挚友', description: '儿时玩伴，生死之交' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch7', novelId, name: '赤焰老祖', alias: '',
        appearance: '浑身烈焰缠绕，面容扭曲',
        personality: '暴虐嗜杀，以吞噬他人修为为乐',
        background: '上古魔修残魂，被封印于九幽秘境深处。曾是一方魔尊，被正道联手镇压。',
        tags: [{ name: '反派', type: 'preset' }, { name: '九幽秘境', type: 'worldview', worldId: 'ws3' }],
        status: 'dead', affiliation: '魔渊', realm: '合体期',
        relationships: [
          { targetId: 'ch4', type: '主仆', description: '冥渊试图释放赤焰老祖' },
          { targetId: 'ch3', type: '仇敌', description: '三百年前被青云真人镇压' },
        ],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
      {
        id: 'ch8', novelId, name: '云梦瑶', alias: '天机圣女',
        appearance: '紫衣飘飘，眉心有星形印记',
        personality: '神秘莫测，似乎能预知未来',
        background: '天机阁圣女，修习天机术，能窥探命运走向。尚未正式出场。',
        tags: [{ name: '正道', type: 'preset' }, { name: '天机阁', type: 'custom' }],
        status: 'upcoming', affiliation: '天机阁', realm: '金丹大圆满',
        relationships: [],
        chapterIds: [], firstAppearChapterId: null, createdAt: now, updatedAt: now,
      },
    ]
    await db.characters.bulkAdd(items)
  },
}
