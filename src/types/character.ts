export interface CharacterTag {
  name: string
  type: 'preset' | 'worldview' | 'custom'
  worldId?: string
}

export interface CharacterRelationship {
  targetId: string
  type: string
  description: string
}

export interface Character {
  id: string
  novelId: string
  name: string
  alias: string
  appearance: string
  personality: string
  background: string
  tags: CharacterTag[]
  status: 'upcoming' | 'active' | 'left' | 'dead'
  affiliation: string
  realm: string
  relationships: CharacterRelationship[]
  chapterIds: string[]
  firstAppearChapterId: string | null
  createdAt: number
  updatedAt: number
}
