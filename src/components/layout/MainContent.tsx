import { ChapterEditor, ChapterPreview } from '@/components/chapter'
import { WorldviewPage } from '@/components/worldview'
import { CharacterPage } from '@/components/character'
import { PlotPage } from '@/components/plot'
import { AIPage } from '@/components/ai'
import { Icon } from '@/components/ui'
import { useUIStore } from '@/stores/useUIStore'
import { useChapterStore } from '@/stores/useChapterStore'

export function MainContent() {
  const currentPage = useUIStore((s) => s.currentPage)
  const isEditing = useChapterStore((s) => s.isEditing)

  const renderPage = () => {
    if (currentPage === 'chapter') {
      return (
        <main className="content-center">
          <div className="chapter-editor-card">
            {isEditing ? <ChapterEditor /> : <ChapterPreview />}
          </div>
        </main>
      )
    }

    if (currentPage === 'worldview') {
      return (
        <main className="content-center" style={{ padding: 0 }}>
          <WorldviewPage />
        </main>
      )
    }

    if (currentPage === 'character') {
      return (
        <main className="content-center" style={{ padding: 0 }}>
          <CharacterPage />
        </main>
      )
    }

    if (currentPage === 'plot') {
      return (
        <main className="content-center" style={{ padding: 0 }}>
          <PlotPage />
        </main>
      )
    }

    if (currentPage === 'ai') {
      return (
        <main className="content-center" style={{ padding: 0 }}>
          <AIPage />
        </main>
      )
    }

    return (
      <main className="content-center">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 14, color: 'var(--text-dim)' }}>请从导航栏选择页面</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <div key={currentPage} className="page-transition">
      {renderPage()}
    </div>
  )
}
