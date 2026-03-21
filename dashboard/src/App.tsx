import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import DashboardPage from '@/pages/DashboardPage'
import ChannelsPage from '@/pages/ChannelsPage'
import SkillsPage from '@/pages/SkillsPage'
import PipelinesPage from '@/pages/PipelinesPage'
import VideosPage from '@/pages/VideosPage'
import channelsJson from '@data/channels.json'
import skillsJson from '@data/skills.json'
import pipelinesJson from '@data/pipelines.json'
import videosJson from '@data/videos.json'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/channels', label: 'Channels' },
  { to: '/skills', label: 'Skills' },
  { to: '/pipelines', label: 'Pipelines' },
  { to: '/videos', label: 'Videos' },
]

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)', color: 'var(--text-primary)' }}>
        {/* Header */}
        <header style={{ background: 'var(--bg-header)', borderBottom: '1px solid var(--border)' }} className="px-4 py-2">
          <div className="max-w-[1100px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold tracking-[4px] uppercase" style={{ color: 'var(--text-high)' }}>
                PIPELINE
              </span>
              <span className="text-[10px] tracking-[2px] uppercase" style={{ color: 'var(--text-muted)' }}>
                SYS CORTEX
              </span>
            </div>
            <div className="flex items-center gap-4 text-[10px] tracking-[1px]" style={{ color: 'var(--text-dim)' }}>
              <span>CH:{channelsJson.channels.length}</span>
              <span>SK:{skillsJson.skills.length}</span>
              <span>PL:{pipelinesJson.pipelines.length}</span>
              <span>VD:{videosJson.videos.length}</span>
              <span className="dot-pulse inline-block w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
            </div>
          </div>
        </header>

        {/* Navigation - horizontal, centered, scrollable */}
        <nav style={{ borderBottom: '1px solid var(--border)' }} className="overflow-x-auto">
          <div className="max-w-[1100px] mx-auto flex items-center justify-center gap-0">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 py-6 px-4">
          <div className="max-w-[1100px] mx-auto">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/channels" element={<ChannelsPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/pipelines" element={<PipelinesPage />} />
              <Route path="/videos" element={<VideosPage />} />
            </Routes>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-4 py-2 text-right" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="max-w-[1100px] mx-auto text-[9px] tracking-[2px] uppercase" style={{ color: 'var(--text-muted)' }}>
            SYS CORTEX v1.0 // PIPELINE MANAGER
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
