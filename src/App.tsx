import { useEffect } from 'react'
import { TopNav, Sidebar, RightPanel, MainContent, AIPanel } from '@/components/layout'
import { ToastProvider } from '@/components/ui'
import { useUIStore } from '@/stores/useUIStore'
import { useNovelStore } from '@/stores/useNovelStore'

function App() {
  const currentPage = useUIStore((s) => s.currentPage)
  const loadNovels = useNovelStore((s) => s.loadNovels)

  useEffect(() => {
    loadNovels()
  }, [loadNovels])

  return (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <TopNav />
        <div className="main-layout">
          {currentPage === 'chapter' && <Sidebar />}
          <MainContent />
          {currentPage === 'chapter' && <RightPanel />}
        </div>
        {currentPage !== 'ai' && <AIPanel />}
      </div>
    </ToastProvider>
  )
}

export default App
