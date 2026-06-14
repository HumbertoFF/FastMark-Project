import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBolt, faBuilding, faPalette, faUsers, faRightFromBracket, faBars, faTimes, faUserShield
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'

const navItems = [
  { to: '/admin', label: 'Estabelecimentos', icon: faBuilding, end: true },
  { to: '/admin/themes', label: 'Temas', icon: faPalette },
  { to: '/admin/users', label: 'Usuários', icon: faUsers },
  { to: '/admin/profile', label: 'Meu perfil', icon: faUserShield },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-gray-900 border-r border-gray-800 w-64">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
        <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
          <FontAwesomeIcon icon={faBolt} className="text-white text-sm" />
        </div>
        <div>
          <span className="text-white font-bold text-lg tracking-tight">FASTMARK</span>
          <span className="block text-xs text-violet-400 font-medium -mt-0.5">Admin</span>
        </div>
      </div>

      <div className="px-6 py-4 border-b border-gray-800">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Logado como</p>
        <p className="text-white text-sm font-medium">{user?.name}</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <FontAwesomeIcon icon={item.icon} className="w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 w-full transition-colors"
        >
          <FontAwesomeIcon icon={faRightFromBracket} className="w-4" />
          Sair
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800">
          <span className="text-white font-bold">FASTMARK Admin</span>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-gray-400 hover:text-white">
            <FontAwesomeIcon icon={mobileOpen ? faTimes : faBars} />
          </button>
        </div>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
