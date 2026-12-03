import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Box,
  Cpu,
  FlaskConical,
  GraduationCap,
  Hand,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react'
import { usePlatform } from '../features/PlatformContext'
import { cn } from '../utils/cn'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/studio', label: '3D Design Studio', icon: Sparkles, highlight: true },
  { to: '/practice', label: 'Hands-On Practice', icon: Hand, highlight: true },
  { to: '/modules', label: 'Lab Modules (8)', icon: FlaskConical },
  { to: '/library', label: '3D Model Library', icon: Box },
  { to: '/education', label: 'Academy & Quizzes', icon: GraduationCap },
  { to: '/student', label: 'Student Panel', icon: UserCheck },
  { to: '/professor', label: 'Professor Panel', icon: ShieldCheck },
]

export function MainLayout() {
  const { role, setRole, toasts, dismissToast } = usePlatform()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="medical-grid-bg flex min-h-screen bg-[#050914] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-cyan-500/15 bg-[#060b18]/90 backdrop-blur-xl lg:flex">
        <SidebarContent onNavigate={() => {}} />
      </aside>

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex lg:hidden"
          >
            <div
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              className="relative z-10 flex w-64 flex-col border-r border-cyan-500/20 bg-[#060b18]"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[4.25rem] items-center justify-between border-b border-cyan-500/15 bg-[#060b18]/85 px-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-300 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span className="font-mono-tech text-xs text-slate-400">
                WEBGL CAD ENGINE · <strong className="text-cyan-300">ONLINE</strong>
              </span>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">Workspace Role:</span>
            <div className="flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
              {['Student', 'Professor', 'Technician'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-medium transition-all',
                    role === r
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>

      {/* Live Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              className="glass-panel flex items-start justify-between gap-2 rounded-2xl border-cyan-400/40 p-3.5 shadow-2xl"
            >
              <div>
                <p className="text-xs font-bold text-cyan-200">{t.title}</p>
                {t.detail && <p className="mt-0.5 text-[11px] text-slate-300">{t.detail}</p>}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand */}
        <div className="mb-6 flex items-center gap-3 px-2 pt-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/25">
            <Cpu className="h-5 w-5 text-slate-950" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              DentaLab <span className="text-cyan-400">3D</span>
            </div>
            <div className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
              University CAD Suite
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all',
                    isActive
                      ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.14)]'
                      : item.highlight
                      ? 'border border-blue-500/25 bg-blue-500/10 text-blue-200 hover:bg-blue-500/20'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Footer Status */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-3.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-200">32-Tooth Typodont</span>
          <span className="font-mono-tech text-cyan-300">v4.2</span>
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
          Calibrated to FDI &amp; Universal dental nomenclature with PBR optical shaders.
        </p>
      </div>
    </div>
  )
}
