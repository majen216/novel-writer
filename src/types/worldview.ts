export interface WorldSetting {
  id: string
  novelId: string
  name: string
  description: string
  tags: string[]
  parentId: string | null
  chapterIds: string[]
  createdAt: number
  updatedAt: number
}
