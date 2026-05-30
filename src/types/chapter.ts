import type { WritingStyle } from './settings'

export interface Chapter {
  id: string
  novelId: string
  title: string
  content: string
  status: 'draft' | 'published'
  order: number
  wordCount: number
  createdAt: number
  updatedAt: number
  plotPoints: string[]
  styleOverride: WritingStyle | null
}
