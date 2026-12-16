import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronsLeft,
  ChevronsRight,
  CircleHelp,
  ClipboardList,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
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
  {
    label: 'Paramètres',
    items: [{ to: '/profile', label: 'Mon profil', icon: Settings, roles: everyone }],
  },
]

const roleLabels: Record<Role, string> = {
  ADMIN: 'Administrateur',
  PERSONNEL: 'Personnel',
  ENSEIGNANT: 'Enseignant',
  ETUDIANT: 'Étudiant',
}

function HelpButton() {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label="Besoin d’aide ?"
        className="grid size-6 place-items-center rounded-full border border-brand-200 bg-white/70 text-brand-700 transition-colors hover:bg-white"
      >
        <CircleHelp size={13} strokeWidth={1.9} />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        Besoin d’aide ?
      </span>
    </span>
  )
}

export function AppLayout() {
  const { user, logout, setRole, canSwitchRole } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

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
        className={`fixed bottom-0 left-0 top-0 z-40 flex w-[248px] flex-col border-r border-brand-200 bg-brand-50 transition-[width,transform] duration-200 lg:bottom-3 lg:left-3 lg:top-3 lg:rounded-3xl lg:border lg:shadow-[0_12px_40px_rgba(196,85,31,0.14)] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[248px]'}`}
      >
        <div className={`mb-5 flex pt-4 ${collapsed ? 'flex-col items-center gap-2 px-0' : 'items-center justify-between px-3'}`}>
          <NavLink
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-2 text-base font-semibold text-brand-900 ${collapsed ? 'lg:justify-center' : ''}`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-500 text-white">
              <GraduationCap size={18} />
            </span>
            {!collapsed ? <span>SIGIS</span> : null}
          </NavLink>

          <button
            type="button"
            aria-label={collapsed ? 'Déployer le menu' : 'Réduire le menu'}
            onClick={() => setCollapsed((value) => !value)}
            className="hidden size-7 place-items-center rounded-lg text-brand-700 hover:bg-white lg:grid"
          >
            {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </button>

          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setSidebarOpen(false)}
            className="text-brand-700 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className={`flex-1 space-y-4 overflow-y-auto ${collapsed ? 'px-2' : 'px-3'}`} aria-label="Navigation principale">
          {groups.map((group) => {
            const items = group.items.filter((item) => user && item.roles.includes(user.role))
            if (items.length === 0) return null
            return (
              <div key={group.label}>
                {!collapsed ? (
                  <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-brand-700/70">
                    {group.label}
                  </p>
                ) : (
                  <div className="mx-auto mb-2 h-px w-6 bg-brand-200" />
                )}
                <ul className={`relative space-y-0.5 ${collapsed ? '' : 'ml-2 border-l border-brand-200 pl-3'}`}>
                  {items.map((item) => (
                    <li
                      key={item.to}
                      className={collapsed ? '' : 'relative before:absolute before:-left-3 before:top-1/2 before:h-px before:w-3 before:bg-brand-200'}
                    >
                      <NavLink
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        title={item.label}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors ${
                            collapsed ? 'justify-center' : ''
                          } ${
                            isActive
                              ? 'bg-brand-500 text-white shadow-[0_6px_16px_rgba(196,85,31,0.22)]'
                              : 'text-brand-900/75 hover:bg-white hover:text-brand-800'
                          }`
                        }
                      >
                        <item.icon size={16} strokeWidth={1.8} />
                        {!collapsed ? <span>{item.label}</span> : null}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className={`mt-3 border-t border-brand-200 px-3 pb-3 pt-3 ${collapsed ? 'lg:px-2' : ''}`}>
          <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">
              {initials}
            </span>
            {!collapsed ? (
              <>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-xs font-semibold text-brand-900">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <p className="truncate text-[11px] text-brand-700">{user ? roleLabels[user.role] : ''}</p>
                </div>
                <NavLink
                  to="/profile"
                  aria-label="Paramètres du compte"
                  title="Paramètres du compte"
                  className="grid size-7 place-items-center rounded-lg text-brand-700 hover:bg-white"
                >
                  <Settings size={15} />
                </NavLink>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Se déconnecter"
                  title="Se déconnecter"
                  className="grid size-7 place-items-center rounded-lg text-brand-700 hover:bg-white"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : null}
          </div>

          <div className={`mt-3 flex items-center ${collapsed ? 'justify-center' : 'pl-0.5'}`}>
            <HelpButton />
          </div>
        </div>
      </aside>

      <div className={collapsed ? 'lg:pl-[100px]' : 'lg:pl-[272px]'}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur md:px-6">
          <button type="button" aria-label="Ouvrir le menu" onClick={() => setSidebarOpen(true)} className="text-muted lg:hidden">
            <Menu size={20} />
          </button>

          <label className="relative hidden max-w-xs flex-1 md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={15} />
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
              <Bell size={16} />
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
