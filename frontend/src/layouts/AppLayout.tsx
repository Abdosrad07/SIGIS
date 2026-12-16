import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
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

export function AppLayout() {
  const { user, logout, setRole, canSwitchRole } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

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
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-white px-3 py-5 transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-7 flex items-center justify-between px-2">
          <NavLink to="/dashboard" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2 text-base font-semibold text-ink">
            <span className="grid size-8 place-items-center rounded-xl bg-brand-500 text-white"><GraduationCap size={18} /></span>
            SIGIS
          </NavLink>
          <button type="button" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)} className="text-muted lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto" aria-label="Navigation principale">
          {groups.map((group) => {
            const items = group.items.filter((item) => user && item.roles.includes(user.role))
            if (items.length === 0) return null
            return (
              <div key={group.label}>
                <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted/80">{group.label}</p>
                <ul className="space-y-0.5">
                  {items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors ${
                            isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-canvas hover:text-ink'
                          }`
                        }
                      >
                        <item.icon size={16} strokeWidth={1.8} />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className="mt-4 rounded-xl bg-brand-50 p-3">
          <p className="text-xs font-semibold text-brand-800">Besoin d’aide ?</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-brand-700/80">Consultez le guide d’utilisation de SIGIS.</p>
          <button type="button" className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700">
            <LifeBuoy size={13} /> Centre d’aide
          </button>
        </div>
      </aside>

      <div className="lg:pl-60">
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
              <label className="hidden items-center gap-1.5 rounded-lg border border-dashed border-brand-200 bg-brand-50 px-2 py-1.5 text-[11px] text-brand-800 sm:flex">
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

            <div className="flex items-center gap-2 border-l border-line pl-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{initials}</span>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-semibold text-ink">{user?.first_name} {user?.last_name}</p>
                <p className="text-[11px] text-muted">{user ? roleLabels[user.role] : ''}</p>
              </div>
              <button type="button" onClick={onLogout} aria-label="Se déconnecter" className="ml-1 text-muted hover:text-ink">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 md:px-6 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
