export interface PlotPoint {
  id: string
  novelId: string
  name: string
  type: 'main' | 'sub'
  parentId: string | null
  description: string
  detail: string
  status: 'planned' | 'writing' | 'completed'
  chapterId: string | null
  timeLabel: string
  order: number
  tags: string[]
  linkedCharacterIds: string[]
  linkedWorldIds: string[]
  foreshadowId: string | null
  foreshadowStatus: 'none' | 'planted' | 'resolved' | 'abandoned'
  createdAt: number
  updatedAt: number
}

export const PP_PRESET_TAGS = [
  '开篇', '过渡', '高潮', '转折', '收束',
  '伏笔', '战斗', '日常', '修炼', '揭秘', '情感',
]

export const PP_STATUS_MAP: Record<PlotPoint['status'], { label: string; color: string }> = {
  planned: { label: '计划中', color: '#6b7280' },
  writing: { label: '写作中', color: '#eab308' },
  completed: { label: '已完成', color: '#22c55e' },
}

export const PP_TYPE_MAP: Record<PlotPoint['type'], { label: string; color: string }> = {
  main: { label: '主线', color: '#38bdf8' },
  sub: { label: '支线', color: '#a78bfa' },
}
