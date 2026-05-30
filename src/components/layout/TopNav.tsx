import { Icon } from '@/components/ui'
import { useUIStore } from '@/stores/useUIStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { NovelSelector } from '@/components/novel'

const navItems = [
  { key: 'chapter' as const, label: '章节', icon: 'book' },
  { key: 'worldview' as const, label: '世界观', icon: 'globe' },
  { key: 'character' as const, label: '角色', icon: 'user' },
  { key: 'plot' as const, label: '剧情', icon: 'activity' },
  { key: 'ai' as const, label: 'AI', icon: 'zap' },
]

export function TopNav() {
  const currentPage = useUIStore((s) => s.currentPage)
  const navigate = useUIStore((s) => s.navigate)
  const isConfigured = useSettingsStore((s) => s.isConfigured)
  const model = useSettingsStore((s) => s.model)

  return (
    <nav className="topbar">
      <div className="topbar-brand">
        <div className="logo-icon">
          <Icon name="book" size={18} />
        </div>
        <span className="title">墨韵书阁</span>
        <NovelSelector />
      </div>

      <div className="topbar-nav">
        {navItems.map((item) => (
          <button
            key={item.key}
            className={currentPage === item.key ? 'active' : ''}
            onClick={() => navigate(item.key)}
          >
            <Icon name={item.icon} size={14} />
            {item.label}
          </button>
        ))}
      </div>

      <div className="topbar-actions">
        <span className={`api-dot ${isConfigured ? '' : 'off'}`} />
        <span className="api-label">
          {isConfigured ? `DeepSeek · ${model}` : '未配置'}
        </span>
        <button className="btn-icon" onClick={() => navigate('ai')}>
          <Icon name="settings" size={16} />
        </button>
      </div>
    </nav>
  )
}
