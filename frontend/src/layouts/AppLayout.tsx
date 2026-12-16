import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import type { Role } from '../types/api'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles: Role[]
}

const everyone: Role[] = ['ADMIN', 'PERSONNEL', 'ENSEIGNANT', 'ETUDIANT']
const staff: Role[] = ['ADMIN', 'PERSONNEL']
const staffAndTeacher: Role[] = ['ADMIN', 'PERSONNEL', 'ENSEIGNANT']

const solid = { fill: 'currentColor', strokeWidth: 1.5 } as const

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Menu principal',
    items: [{ to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: everyone }],
  },
  {
    label: 'Gestion',
    items: [
      { to: '/admissions', label: 'Admissions', icon: ClipboardList, roles: staff },
      { to: '/students', label: 'Étudiants', icon: Users, roles: staff },
      { to: '/documents', label: 'Documents', icon: FileText, roles: staff },
      { to: '/my-admission', label: 'Mon admission', icon: ClipboardList, roles: ['ETUDIANT'] },
      { to: '/my-documents', label: 'Mes documents', icon: FileText, roles: ['ETUDIANT'] },
    ],
  },
  {
    label: 'Académique',
    items: [
      { to: '/teaching-units', label: 'Unités d’enseignement', icon: BookOpen, roles: staff },
      { to: '/enrollments', label: 'Inscriptions', icon: CalendarCheck, roles: staff },
      { to: '/grades', label: 'Notes', icon: FileCheck2, roles: staffAndTeacher },
      { to: '/transcripts', label: 'Relevés', icon: GraduationCap, roles: everyone },
      { to: '/my-enrollments', label: 'Mes inscriptions', icon: CalendarCheck, roles: ['ETUDIANT'] },
      { to: '/my-grades', label: 'Mes notes', icon: FileCheck2, roles: ['ETUDIANT'] },
    ],
  },
]

const roleLabels: Record<Role, string> = {
  ADMIN: 'Administrateur',
  PERSONNEL: 'Personnel',
  ENSEIGNANT: 'Enseignant',
  ETUDIANT: 'Étudiant',
}

export function AppLayout() {
  const { user, logout, setRole, canSwitchRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const resizeTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (resizeTimer.current !== null) window.clearTimeout(resizeTimer.current)
    },
    [],
  )

  const onToggleSidebar = () => {
    setResizing(true)
    setCollapsed((value) => !value)
    if (resizeTimer.current !== null) window.clearTimeout(resizeTimer.current)
    resizeTimer.current = window.setTimeout(() => {
      setResizing(false)
      resizeTimer.current = null
    }, 360)
  }

  const measureIndicator = useCallback(() => {
    const nav = navRef.current
    const active = linkRefs.current[location.pathname]
    if (!nav || !active) {
      setIndicator(null)
      return
    }
    const navBox = nav.getBoundingClientRect()
    const linkBox = active.getBoundingClientRect()
    const next = {
      top: linkBox.top - navBox.top + nav.scrollTop,
      height: linkBox.height,
    }
    setIndicator((previous) =>
      previous && previous.top === next.top && previous.height === next.height ? previous : next,
    )
  }, [location.pathname])

  useLayoutEffect(() => {
    measureIndicator()
    const frame = requestAnimationFrame(measureIndicator)
    return () => cancelAnimationFrame(frame)
  }, [measureIndicator, user?.role, collapsed, sidebarOpen])

  useEffect(() => {
    const nav = navRef.current
    if (!nav || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measureIndicator())
    observer.observe(nav)
    return () => observer.disconnect()
  }, [measureIndicator])

  const onLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = user
    ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase()
    : '??'

  return (
    <div className="min-h-screen bg-canvas">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-ink/30 lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-40 flex w-[248px] flex-col border-r border-white/10 bg-black text-white transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:bottom-3 lg:left-3 lg:top-3 lg:rounded-3xl lg:border ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[248px]'}`}
      >
        <div className={`mb-5 flex pt-4 ${collapsed ? 'flex-col items-center gap-2 px-0' : 'items-center justify-between px-3'}`}>
          <NavLink
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-2 text-base font-semibold text-white ${collapsed ? 'lg:justify-center' : ''}`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-500 text-white">
              <GraduationCap size={18} {...solid} />
            </span>
            {!collapsed ? <span>SIGIS</span> : null}
          </NavLink>

          <button
            type="button"
            aria-label={collapsed ? 'Déployer le menu' : 'Réduire le menu'}
            onClick={onToggleSidebar}
            className="hidden size-7 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:grid"
          >
            {collapsed ? <PanelLeftOpen size={17} strokeWidth={2} /> : <PanelLeftClose size={17} strokeWidth={2} />}
          </button>

          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setSidebarOpen(false)}
            className="text-white/70 hover:text-white lg:hidden"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <nav
          ref={navRef}
          className={`relative flex flex-1 flex-col gap-4 overflow-y-auto ${collapsed ? 'px-2' : 'px-3'}`}
          aria-label="Navigation principale"
        >
          {indicator ? (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute z-0 rounded-xl border border-white/20 bg-gradient-to-r from-brand-600 to-brand-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] ${
                resizing ? '' : 'transition-[top,height] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${collapsed ? 'left-2 right-2' : 'left-[30px] right-3'}`}
              style={{ top: indicator.top, height: indicator.height }}
            />
          ) : null}

          {groups.map((group) => {
            const items = group.items.filter((item) => user && item.roles.includes(user.role))
            if (items.length === 0) return null
            return (
              <div key={group.label}>
                {!collapsed ? (
                  <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                    {group.label}
                  </p>
                ) : (
                  <div className="mx-auto mb-2 h-px w-6 bg-white/20" />
                )}
                <ul className={`relative space-y-0.5 ${collapsed ? '' : 'ml-2 border-l border-white/20 pl-3'}`}>
                  {items.map((item) => (
                    <li
                      key={item.to}
                      className={collapsed ? '' : 'relative before:absolute before:-left-3 before:top-1/2 before:h-px before:w-3 before:bg-white/20'}
                    >
                      <NavLink
                        ref={(node) => {
                          linkRefs.current[item.to] = node
                        }}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        title={item.label}
                        className={({ isActive }) =>
                          `relative z-10 flex items-center gap-2.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors ${
                            collapsed ? 'justify-center' : ''
                          } ${isActive ? 'text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon
                              size={16}
                              fill={isActive ? 'currentColor' : 'none'}
                              strokeWidth={isActive ? 1.5 : 2}
                            />
                            {!collapsed ? <span>{item.label}</span> : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className={`mt-3 border-t border-white/10 px-3 pb-4 pt-3 ${collapsed ? 'lg:px-2' : ''}`}>
          <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[11px] font-semibold text-black">
              {initials}
            </span>
            {!collapsed ? (
              <>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-xs font-semibold text-white">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <p className="truncate text-[11px] text-white/55">{user ? roleLabels[user.role] : ''}</p>
                </div>
                <NavLink
                  to="/profile"
                  aria-label="Paramètres du compte"
                  title="Paramètres du compte"
                  className="grid size-7 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <Settings size={15} {...solid} />
                </NavLink>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Se déconnecter"
                  title="Se déconnecter"
                  className="grid size-7 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <LogOut size={15} {...solid} />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </aside>

      <div className={`transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${collapsed ? 'lg:pl-[100px]' : 'lg:pl-[272px]'}`}>
        <header className="sticky top-3 z-20 mx-3 mt-3 flex h-16 items-center gap-3 rounded-2xl border border-line bg-white/90 px-4 shadow-[0_8px_30px_rgba(28,25,23,0.06)] backdrop-blur-xl md:mx-6">
          <button type="button" aria-label="Ouvrir le menu" onClick={() => setSidebarOpen(true)} className="text-muted lg:hidden">
            <Menu size={20} strokeWidth={2} />
          </button>

          <label className="relative hidden max-w-xs flex-1 md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={15} {...solid} />
            <input
              type="search"
              placeholder="Rechercher un étudiant, une admission…"
              aria-label="Recherche globale"
              className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-xs outline-none placeholder:text-muted/70 focus:border-brand-400 focus:bg-white"
            />
          </label>

          <div className="ml-auto flex items-center gap-2.5">
            {canSwitchRole && user ? (
              <label className="flex items-center gap-1.5 rounded-lg border border-dashed border-brand-200 bg-brand-50 px-2 py-1.5 text-[11px] text-brand-800">
                Démo
                <select
                  aria-label="Changer de rôle (mode démo)"
                  value={user.role}
                  onChange={(event) => setRole(event.target.value as Role)}
                  className="bg-transparent text-[11px] font-semibold outline-none"
                >
                  {(Object.keys(roleLabels) as Role[]).map((role) => (
                    <option key={role} value={role}>{roleLabels[role]}</option>
                  ))}
                </select>
              </label>
            ) : null}

            <button type="button" aria-label="Notifications" className="relative grid size-9 place-items-center rounded-xl border border-line text-muted hover:text-ink">
              <Bell size={16} {...solid} />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand-500" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 md:px-6 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
