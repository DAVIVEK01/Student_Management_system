import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, GraduationCap, LogOut,
  Menu, X, ChevronRight, Bell
} from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-ink-950 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={clsx(
        'fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col bg-ink-900 border-r border-ink-800',
        'transition-transform duration-300 lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-ink-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-acid-500 rounded-lg flex items-center justify-center">
              <GraduationCap size={16} className="text-ink-950" />
            </div>
            <span className="font-display font-bold text-ink-50 text-lg tracking-tight">
              Academia
            </span>
          </div>
          <button
            className="lg:hidden text-ink-500 hover:text-ink-200"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="text-xs font-semibold text-ink-600 uppercase tracking-widest px-3 mb-3">
            Navigation
          </p>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => clsx('nav-item', isActive && 'active')}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              <ChevronRight size={14} className="opacity-30" />
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-ink-800">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-ink-800/50 mb-2">
            <div className="w-8 h-8 rounded-full bg-acid-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-acid-400 text-xs font-bold font-display">
                {user?.fullName?.[0] || user?.username?.[0] || 'A'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-100 truncate">
                {user?.fullName || user?.username}
              </p>
              <p className="text-xs text-ink-500 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm
                       text-ink-500 hover:text-coral-400 hover:bg-coral-500/10
                       transition-all duration-150"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-ink-900/80 backdrop-blur-md border-b border-ink-800 flex items-center px-6 gap-4 flex-shrink-0">
          <button
            className="lg:hidden text-ink-500 hover:text-ink-200 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="flex-1" />

          <button className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-ink-800 border border-ink-700 text-ink-400 hover:text-ink-200 transition-colors">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-acid-500 rounded-full" />
          </button>

          <div className="h-9 w-px bg-ink-800" />

          <div className="flex items-center gap-2 text-sm">
            <div className="w-7 h-7 rounded-full bg-acid-500/20 flex items-center justify-center">
              <span className="text-acid-400 text-xs font-bold">
                {user?.fullName?.[0] || 'A'}
              </span>
            </div>
            <span className="text-ink-300 hidden sm:block">{user?.fullName || user?.username}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
