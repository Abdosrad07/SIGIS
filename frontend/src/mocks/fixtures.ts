import type { Admission, DashboardPayload, User } from '../types/api.ts'

export const demoUser: User = {
  id: 1,
  username: 'admin.sigis',
  email: 'admin@sigis.cm',
  first_name: 'Awa',
  last_name: 'Mballa',
  role: 'ADMIN',
  date_joined: '2026-01-12T08:30:00Z',
}

export const usersByRole: Record<User['role'], User> = {
  ADMIN: demoUser,
  PERSONNEL: { ...demoUser, id: 2, username: 'scolarite.sigis', first_name: 'Marie', role: 'PERSONNEL' },
  ENSEIGNANT: { ...demoUser, id: 3, username: 'enseignant.sigis', first_name: 'Paul', role: 'ENSEIGNANT' },
  ETUDIANT: { ...demoUser, id: 4, username: 'etudiant.sigis', first_name: 'Léa', last_name: 'Ndongo', role: 'ETUDIANT' },
}

const adminKpis = [
  { key: 'admissions', label: 'Admissions en attente', value: '24', delta: '+8%', trend: 'up' as const, icon: 'inbox' as const },
  { key: 'students', label: 'Étudiants inscrits', value: '248', delta: '+12%', trend: 'up' as const, icon: 'users' as const },
  { key: 'documents', label: 'Documents à valider', value: '07', delta: '-3%', trend: 'down' as const, icon: 'file' as const },
  { key: 'enrollments', label: 'Inscriptions actives', value: '316', delta: '+5%', trend: 'up' as const, icon: 'book' as const },
]

const studentKpis = [
  { key: 'admission', label: 'Mon admission', value: 'Acceptée', delta: '2025-2026', trend: 'up' as const, icon: 'inbox' as const },
  { key: 'documents', label: 'Mes documents', value: '04', delta: '1 à relire', trend: 'down' as const, icon: 'file' as const },
  { key: 'enrollments', label: 'Mes UE inscrites', value: '06', delta: '12 crédits', trend: 'up' as const, icon: 'book' as const },
  { key: 'average', label: 'Moyenne générale', value: '14,25', delta: '+0,8 pt', trend: 'up' as const, icon: 'users' as const },
]

const teacherKpis = [
  { key: 'ues', label: 'Mes unités d’enseignement', value: '04', delta: '2025-2026', trend: 'up' as const, icon: 'book' as const },
  { key: 'students', label: 'Étudiants à évaluer', value: '86', delta: '+12', trend: 'up' as const, icon: 'users' as const },
  { key: 'grades', label: 'Notes à saisir', value: '18', delta: '-6%', trend: 'down' as const, icon: 'file' as const },
  { key: 'average', label: 'Moyenne de mes UE', value: '12,80', delta: '+0,4 pt', trend: 'up' as const, icon: 'inbox' as const },
]

export const academicYears = ['2026-2027', '2025-2026', '2024-2025']

export const admissionsFixture: Admission[] = [
  { id: 101, applicant: 4, applicant_name: 'Léa Ndongo', academic_year: '2026-2027', status: 'DRAFT', submitted_at: null, created_at: '2026-12-14T09:20:00Z' },
  { id: 102, applicant: 1, applicant_name: 'Awa Mballa', academic_year: '2026-2027', status: 'SUBMITTED', submitted_at: '2026-12-15T10:12:00Z', created_at: '2026-12-12T14:05:00Z' },
  { id: 103, applicant: 2, applicant_name: 'Marie Fotso', academic_year: '2026-2027', status: 'SUBMITTED', submitted_at: '2026-12-16T08:40:00Z', created_at: '2026-12-13T11:30:00Z' },
  { id: 104, applicant: 3, applicant_name: 'Paul Essomba', academic_year: '2026-2027', status: 'ACCEPTED', submitted_at: '2026-11-28T16:00:00Z', created_at: '2026-11-20T10:00:00Z' },
  { id: 105, applicant: 5, applicant_name: 'Serge Ngando', academic_year: '2026-2027', status: 'REJECTED', submitted_at: '2026-11-25T13:15:00Z', created_at: '2026-11-18T09:00:00Z' },
  { id: 106, applicant: 6, applicant_name: 'Chantal Biya', academic_year: '2026-2027', status: 'DRAFT', submitted_at: null, created_at: '2026-12-16T15:45:00Z' },
  { id: 107, applicant: 7, applicant_name: 'Hervé Mbarga', academic_year: '2025-2026', status: 'SUBMITTED', submitted_at: '2025-12-10T07:50:00Z', created_at: '2025-12-08T12:00:00Z' },
  { id: 108, applicant: 8, applicant_name: 'Nadia Tchoumi', academic_year: '2025-2026', status: 'ACCEPTED', submitted_at: '2025-11-02T09:30:00Z', created_at: '2025-10-28T10:00:00Z' },
  { id: 109, applicant: 9, applicant_name: 'Roger Nkoulou', academic_year: '2025-2026', status: 'ACCEPTED', submitted_at: '2025-11-12T14:20:00Z', created_at: '2025-11-05T08:00:00Z' },
  { id: 110, applicant: 10, applicant_name: 'Esther Mvogo', academic_year: '2025-2026', status: 'REJECTED', submitted_at: '2025-11-18T11:00:00Z', created_at: '2025-11-10T09:00:00Z' },
  { id: 111, applicant: 4, applicant_name: 'Léa Ndongo', academic_year: '2025-2026', status: 'ACCEPTED', submitted_at: '2025-11-20T10:00:00Z', created_at: '2025-11-12T09:00:00Z' },
  { id: 112, applicant: 11, applicant_name: 'Bruno Essono', academic_year: '2024-2025', status: 'ACCEPTED', submitted_at: '2024-11-15T10:00:00Z', created_at: '2024-11-01T09:00:00Z' },
]

export const dashboardFixture: DashboardPayload = {
  period: '2025-2026',
  kpis: {
    ADMIN: adminKpis,
    PERSONNEL: adminKpis.map((kpi) => ({ ...kpi })),
    ENSEIGNANT: teacherKpis,
    ETUDIANT: studentKpis,
  },
  monthly: [
    { month: 'Jan', enrolled: 18, admitted: 10 },
    { month: 'Fév', enrolled: 26, admitted: 14 },
    { month: 'Mar', enrolled: 21, admitted: 12 },
    { month: 'Avr', enrolled: 34, admitted: 20 },
    { month: 'Mai', enrolled: 29, admitted: 17 },
    { month: 'Juin', enrolled: 41, admitted: 25 },
    { month: 'Juil', enrolled: 37, admitted: 22 },
    { month: 'Août', enrolled: 48, admitted: 31 },
    { month: 'Sep', enrolled: 44, admitted: 28 },
  ],
  activities: [
    { id: 1, student: 'Awa Mballa', initials: 'AM', action: 'Admission soumise', status: 'PENDING', date: '09 déc. 2026 · 09:15' },
    { id: 2, student: 'Léa Ndongo', initials: 'LN', action: 'Inscription validée', status: 'SUCCESS', date: '08 déc. 2026 · 16:42' },
    { id: 3, student: 'Paul Essomba', initials: 'PE', action: 'Note saisie · Mathématiques', status: 'SUCCESS', date: '08 déc. 2026 · 11:08' },
    { id: 4, student: 'Marie Fotso', initials: 'MF', action: 'Document téléversé', status: 'PROGRESS', date: '07 déc. 2026 · 14:30' },
    { id: 5, student: 'Serge Ngando', initials: 'SN', action: 'Relevé généré', status: 'SUCCESS', date: '06 déc. 2026 · 10:02' },
  ],
  pendingDocuments: [
    { id: 1, title: 'Acte de naissance', student: 'Awa Mballa', date: 'Il y a 2 h' },
    { id: 2, title: 'Diplôme BAC', student: 'Léa Ndongo', date: 'Hier' },
    { id: 3, title: 'Pièce d’identité', student: 'Serge Ngando', date: 'Il y a 3 j' },
  ],
  admissionStatus: [
    { name: 'Acceptées', value: 148, fill: '#f98a4e' },
    { name: 'Soumises', value: 24, fill: '#7fa98f' },
    { name: 'Brouillons', value: 12, fill: '#c98761' },
    { name: 'Rejetées', value: 6, fill: '#d9c3ae' },
  ],
}
