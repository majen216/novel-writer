import { create } from 'zustand'

type Page = 'chapter' | 'worldview' | 'character' | 'plot' | 'ai'
type RightPanelTab = 'worldview' | 'character' | 'plot'

interface UIState {
  currentPage: Page
  aiPanelOpen: boolean
  rightPanelTab: RightPanelTab
  navigate: (page: Page) => void
  toggleAIPanel: () => void
  setRightPanelTab: (tab: RightPanelTab) => void
}

export const useUIStore = create<UIState>((set) => ({
  currentPage: 'chapter',
  aiPanelOpen: false,
  rightPanelTab: 'worldview',
  navigate: (page) => set({ currentPage: page }),
  toggleAIPanel: () => set((s) => ({ aiPanelOpen: !s.aiPanelOpen })),
  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),
}))
