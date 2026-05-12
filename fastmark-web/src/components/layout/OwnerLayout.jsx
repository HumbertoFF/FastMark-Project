import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt, faCalendarDays, faScissors, faUsers,
  faGear, faChartBar, faRightFromBracket, faBars, faTimes,
  faGaugeHigh,
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { useTheme } from '../../contexts/ThemeContext'

const navItems = [
  { to: '/owner', label: 'Dashboard', icon: faGaugeHigh, end: true },
  { to: '/owner/appointments', label: 'Agendamentos', icon: faCalendarDays },
  { to: '/owner/services', label: 'Serviços', icon: faScissors },
  { to: '/owner/professionals', label: 'Profissionais', icon: faUsers },
  { to: '/owner/reports', label: 'Relatórios', icon: faChartBar },
  { to: '/owner/settings', label: 'Configurações', icon: faGear },
]

export default function OwnerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { theme } = useTheme()
  const primary = theme?.primaryColor || '#4f46e5'
  const accent = theme?.accentColor || '#6366f1'
  const bg = theme?.bgColor || '#030712'
  const text = theme?.textColor || '#ffffff'

  // Detecta tema claro usando luminância percebida (fórmula ITU-R BT.601)
  // Retorna true se o textColor é escuro (texto escuro = fundo claro)
  const isLight = (() => {
    const hex = (text || '#ffffff').replace('#', '')
    if (hex.length < 6) return false
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    return (r * 299 + g * 587 + b * 114) / 1000 < 128
  })()
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
 
  const Sidebar = () => (
    <aside className="flex flex-col h-full w-64 border-r"
      style={{
        backgroundColor: isLight ? '#ffffff' : '#111827',
        borderColor: isLight ? '#e5e7eb' : '#1f2937',
      }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b"
        style={{ borderColor: isLight ? '#e5e7eb' : '#1f2937' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: primary }}>
          <FontAwesomeIcon icon={faBolt} className="text-white text-sm" />
        </div>
        <span className="font-bold text-lg tracking-tight"
          style={{ color: isLight ? '#111111' : '#ffffff' }}>FASTMARK</span>
      </div>

      {/* User info */}
      <div className="px-6 py-4 border-b"
        style={{ borderColor: isLight ? '#e5e7eb' : '#1f2937' }}>
        <p className="text-xs uppercase tracking-wider mb-1"
          style={{ color: isLight ? '#6b7280' : '#6b7280' }}>Estabelecimento</p>
        <p className="text-sm font-medium truncate"
          style={{ color: isLight ? '#111111' : '#ffffff' }}>{user?.name}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150"
            style={({ isActive }) => ({
              backgroundColor: isActive ? primary : 'transparent',
              color: isActive ? '#ffffff' : isLight ? '#374151' : '#9ca3af',
            })}
          >
            <FontAwesomeIcon icon={item.icon} className="w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t"
        style={{ borderColor: isLight ? '#e5e7eb' : '#1f2937' }}>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-colors"
          style={{ color: isLight ? '#374151' : '#9ca3af' }}>
          <FontAwesomeIcon icon={faRightFromBracket} className="w-4" />
          Sair
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen overflow-hidden"
      style={{ backgroundColor: isLight ? '#f9fafb' : '#030712' }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden"
        style={{ backgroundColor: isLight ? '#f9fafb' : '#030712' }}>      
        {/* Mobile header */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <FontAwesomeIcon icon={faBolt} className="text-white text-xs" />
            </div>
            <span className="text-white font-bold">FASTMARK</span>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-gray-400 hover:text-white">
            <FontAwesomeIcon icon={mobileOpen ? faTimes : faBars} />
          </button>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6"
            style={{ backgroundColor: isLight ? '#f9fafb' : '#030712', color: isLight ? '#111111' : '#ffffff' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
