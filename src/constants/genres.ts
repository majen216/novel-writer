import type { Genre } from '@/types'

export const GENRE_OPTIONS: { value: Genre; label: string; icon: string }[] = [
  { value: 'xuanhuan', label: '玄幻', icon: '⚔️' },
  { value: 'urban', label: '都市', icon: '🏙️' },
  { value: 'scifi', label: '科幻', icon: '🚀' },
  { value: 'history', label: '历史', icon: '📜' },
  { value: 'romance', label: '言情', icon: '💕' },
  { value: 'custom', label: '自定义', icon: '✏️' },
]

export const GENRE_PRESET_TAGS: Record<string, {
  worldview: { name: string; color: string; group: string }[]
  character: { name: string; color: string; group: string }[]
  plot: { name: string; color: string; group: string }[]
}> = {
  xuanhuan: {
    worldview: [
      { name: '功法体系', color: '#7dd3fc', group: '体系' },
      { name: '灵地', color: '#6ee7b7', group: '地理' },
      { name: '秘境', color: '#e8888a', group: '地理' },
      { name: '宗门', color: '#a78bfa', group: '势力' },
      { name: '势力', color: '#a78bfa', group: '势力' },
      { name: '种族', color: '#e8888a', group: '其他' },
      { name: '历史事件', color: '#d4a853', group: '其他' },
      { name: '物品', color: '#6ee7b7', group: '其他' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '配角', color: '#a78bfa', group: '身份' },
      { name: '反派', color: '#e8888a', group: '身份' },
      { name: '正道', color: '#6ee7b7', group: '阵营' },
      { name: '魔修', color: '#e8888a', group: '阵营' },
      { name: '散修', color: '#d4a853', group: '阵营' },
    ],
    plot: [
      { name: '修炼', color: '#7dd3fc', group: '类型' },
      { name: '探险', color: '#6ee7b7', group: '类型' },
      { name: '战斗', color: '#e8888a', group: '类型' },
      { name: '阴谋', color: '#a78bfa', group: '类型' },
      { name: '突破', color: '#d4a853', group: '类型' },
      { name: '寻宝', color: '#6ee7b7', group: '类型' },
    ],
  },
  urban: {
    worldview: [
      { name: '公司', color: '#7dd3fc', group: '组织' },
      { name: '组织', color: '#a78bfa', group: '组织' },
      { name: '地点', color: '#6ee7b7', group: '场景' },
      { name: '社会规则', color: '#d4a853', group: '规则' },
      { name: '行业', color: '#7dd3fc', group: '规则' },
      { name: '家族', color: '#e8888a', group: '势力' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '配角', color: '#a78bfa', group: '身份' },
      { name: '反派', color: '#e8888a', group: '身份' },
      { name: '盟友', color: '#6ee7b7', group: '关系' },
      { name: '上司', color: '#d4a853', group: '关系' },
      { name: '下属', color: '#7dd3fc', group: '关系' },
    ],
    plot: [
      { name: '职场', color: '#7dd3fc', group: '类型' },
      { name: '感情', color: '#e8888a', group: '类型' },
      { name: '冲突', color: '#d4a853', group: '类型' },
      { name: '转折', color: '#a78bfa', group: '类型' },
      { name: '揭秘', color: '#6ee7b7', group: '类型' },
      { name: '成长', color: '#7dd3fc', group: '类型' },
    ],
  },
  scifi: {
    worldview: [
      { name: '科技', color: '#7dd3fc', group: '体系' },
      { name: '星球', color: '#6ee7b7', group: '场景' },
      { name: '势力', color: '#a78bfa', group: '势力' },
      { name: '物种', color: '#e8888a', group: '其他' },
      { name: '历史事件', color: '#d4a853', group: '其他' },
      { name: '规则', color: '#7dd3fc', group: '体系' },
      { name: '装备', color: '#6ee7b7', group: '物品' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '配角', color: '#a78bfa', group: '身份' },
      { name: '反派', color: '#e8888a', group: '身份' },
      { name: 'AI', color: '#7dd3fc', group: '特殊' },
      { name: '外星生物', color: '#e8888a', group: '特殊' },
      { name: '指挥官', color: '#d4a853', group: '身份' },
    ],
    plot: [
      { name: '探索', color: '#6ee7b7', group: '类型' },
      { name: '战斗', color: '#e8888a', group: '类型' },
      { name: '阴谋', color: '#a78bfa', group: '类型' },
      { name: '发现', color: '#7dd3fc', group: '类型' },
      { name: '危机', color: '#d4a853', group: '类型' },
      { name: '进化', color: '#6ee7b7', group: '类型' },
    ],
  },
  history: {
    worldview: [
      { name: '朝代', color: '#d4a853', group: '时代' },
      { name: '势力', color: '#a78bfa', group: '势力' },
      { name: '地点', color: '#6ee7b7', group: '场景' },
      { name: '制度', color: '#7dd3fc', group: '规则' },
      { name: '人物', color: '#e8888a', group: '其他' },
      { name: '事件', color: '#d4a853', group: '其他' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '配角', color: '#a78bfa', group: '身份' },
      { name: '反派', color: '#e8888a', group: '身份' },
      { name: '皇帝', color: '#d4a853', group: '身份' },
      { name: '将军', color: '#6ee7b7', group: '身份' },
      { name: '谋士', color: '#7dd3fc', group: '身份' },
    ],
    plot: [
      { name: '权谋', color: '#a78bfa', group: '类型' },
      { name: '战争', color: '#e8888a', group: '类型' },
      { name: '感情', color: '#e8888a', group: '类型' },
      { name: '变法', color: '#7dd3fc', group: '类型' },
      { name: '暗杀', color: '#d4a853', group: '类型' },
      { name: '联盟', color: '#6ee7b7', group: '类型' },
    ],
  },
  romance: {
    worldview: [
      { name: '场景', color: '#6ee7b7', group: '场景' },
      { name: '社交圈', color: '#a78bfa', group: '势力' },
      { name: '家族', color: '#e8888a', group: '势力' },
      { name: '职业', color: '#7dd3fc', group: '身份' },
      { name: '地点', color: '#6ee7b7', group: '场景' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '恋人', color: '#e8888a', group: '关系' },
      { name: '情敌', color: '#d4a853', group: '关系' },
      { name: '闺蜜', color: '#6ee7b7', group: '关系' },
      { name: '长辈', color: '#a78bfa', group: '关系' },
      { name: '配角', color: '#a78bfa', group: '身份' },
    ],
    plot: [
      { name: '相遇', color: '#6ee7b7', group: '类型' },
      { name: '心动', color: '#e8888a', group: '类型' },
      { name: '误会', color: '#d4a853', group: '类型' },
      { name: '告白', color: '#e8888a', group: '类型' },
      { name: '考验', color: '#a78bfa', group: '类型' },
      { name: '在一起', color: '#6ee7b7', group: '类型' },
    ],
  },
  custom: {
    worldview: [
      { name: '分类1', color: '#7dd3fc', group: '默认' },
      { name: '分类2', color: '#a78bfa', group: '默认' },
      { name: '分类3', color: '#6ee7b7', group: '默认' },
    ],
    character: [
      { name: '主角', color: '#7dd3fc', group: '身份' },
      { name: '配角', color: '#a78bfa', group: '身份' },
      { name: '反派', color: '#e8888a', group: '身份' },
    ],
    plot: [
      { name: '主线', color: '#7dd3fc', group: '类型' },
      { name: '支线', color: '#a78bfa', group: '类型' },
      { name: '转折', color: '#d4a853', group: '类型' },
    ],
  },
}

export function getGenreLabel(genre: Genre, customGenre?: string): string {
  if (genre === 'custom' && customGenre) return customGenre
  return GENRE_OPTIONS.find((g) => g.value === genre)?.label ?? '未知'
}

export function getGenreIcon(genre: Genre): string {
  return GENRE_OPTIONS.find((g) => g.value === genre)?.icon ?? '📖'
}
