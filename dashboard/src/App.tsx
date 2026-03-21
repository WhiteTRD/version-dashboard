import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useState } from 'react'
import DashboardPage from '@/pages/DashboardPage'
import ChannelsPage from '@/pages/ChannelsPage'
import SkillsPage from '@/pages/SkillsPage'
import PipelinesPage from '@/pages/PipelinesPage'
import VideosPage from '@/pages/VideosPage'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/channels', label: 'Channels' },
  { to: '/skills', label: 'Skills' },
  { to: '/pipelines', label: 'Pipelines' },
  { to: '/videos', label: 'Videos' },
]

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex">
        {/* Mobile toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-3 left-3 z-50 md:hidden text-neutral-400 hover:text-neutral-100 text-sm border border-neutral-800 px-2 py-1 bg-neutral-950"
        >
          {sidebarOpen ? '×' : '='}
        </button>

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-44 border-r border-neutral-800 bg-neutral-950 flex flex-col transition-transform md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="px-4 py-4 border-b border-neutral-800">
            <span className="text-xs font-bold tracking-widest uppercase text-neutral-500">
              Pipeline
            </span>
          </div>
          <nav className="flex-1 py-3">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-1.5 text-sm ${
                    isActive
                      ? 'text-neutral-100 bg-neutral-900'
                      : 'text-neutral-500 hover:text-neutral-300'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 md:ml-44 p-6 pt-12 md:pt-6 min-w-0">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/channels" element={<ChannelsPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/pipelines" element={<PipelinesPage />} />
            <Route path="/videos" element={<VideosPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
