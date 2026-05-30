export type Genre = 'xuanhuan' | 'urban' | 'scifi' | 'history' | 'romance' | 'custom'

export interface Novel {
  id: string
  name: string
  description: string
  genre: Genre
  customGenre?: string
  createdAt: number
  updatedAt: number
}
