import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  House,
  Building2,
  ScrollText,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react'
import Logo from './Logo'
import { OpsProvider } from '../pages/ops/store'

const NAV_ITEMS = [
  { to: '/ops', icon: House, label: 'Home', end: true },
  { to: '/ops/workspaces', icon: Building2, label: 'Workspaces', end: false },
  { to: '/ops/audit', icon: ScrollText, label: 'Audit log', end: false },
]

export default function OpsShell() {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <OpsProvider>
      <div className="h-screen bg-white flex overflow-hidden">
        {mobileOpen && (
          <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 bg-[#FAF7F4] border-r border-brand-border flex flex-col transition-all duration-200 lg:static lg:z-auto lg:h-full ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
        >
          <div className={`pt-4 pb-4 flex flex-col items-center ${collapsed ? 'px-3' : 'px-6'}`}>
            <button
              onClick={() => { setCollapsed(!collapsed); setMobileOpen(false); }}
              className="w-8 h-8 mb-3 bg-white border border-brand-border rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 hover:border-neutral-400 transition-colors"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            {collapsed ? (
              <img src={import.meta.env.BASE_URL + 'yuzu-logo.svg'} alt="yuzu" className="h-8" />
            ) : (
              <>
                <Logo className="h-9" />
                <span className="mt-2 text-[11px] font-semibold text-white bg-yuzu-900 px-3 py-0.5 rounded-full">
                  Super Admin
                </span>
              </>
            )}
          </div>

          <nav className={`flex-1 min-h-0 py-4 overflow-y-auto space-y-1 ${collapsed ? 'px-2' : 'px-3'}`}>
            {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-xl transition-all group relative ${
                    collapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'
                  } ${
                    isActive
                      ? 'bg-yuzu-400 text-white shadow-[0_2px_8px_rgba(246,196,83,0.35)]'
                      : 'text-brand-text-secondary hover:bg-white hover:text-brand-text'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="text-sm font-medium">{label}</span>}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2.5 py-1 bg-neutral-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                    {label}
                  </div>
                )}
              </NavLink>
            ))}
          </nav>

          <div ref={dropdownRef} className={`shrink-0 border-t border-brand-border relative ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}`}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`flex items-center rounded-xl hover:bg-white transition-colors w-full group relative ${
                collapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2.5'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-yuzu-900 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                P
              </div>
              {!collapsed && (
                <>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium text-brand-text truncate">Priya</p>
                    <p className="text-[11px] text-brand-text-secondary truncate">yuzu staff · Super admin</p>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </>
              )}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1 bg-neutral-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  Priya
                </div>
              )}
            </button>

            {dropdownOpen && (
              <div className={`absolute bottom-full mb-2 w-60 bg-white rounded-xl border border-brand-border shadow-lg py-1.5 z-50 ${
                collapsed ? 'left-full ml-2' : 'left-3 right-3 w-auto'
              }`}>
                <div className="py-1">
                  <button
                    onClick={() => { setDropdownOpen(false); navigate('/app'); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-brand-text-secondary hover:bg-neutral-50 hover:text-brand-text transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Customer admin
                  </button>
                </div>
                <div className="border-t border-neutral-100 pt-1">
                  <button
                    onClick={() => { setDropdownOpen(false); navigate('/'); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
          <div className="lg:hidden px-4 py-3">
            <button onClick={() => setMobileOpen(true)} className="p-1.5 text-neutral-500 hover:text-neutral-700">
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <main className="flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </OpsProvider>
  )
}
