import type {
  Admission,
  DashboardPayload,
  Enrollment,
  Grade,
  StudentDocument,
  StudentRecord,
  TeachingUnit,
  Transcript,
  User,
} from '../types/api.ts'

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

export const studentsFixture: StudentRecord[] = [
  { id: 1, matricule: 'SIGIS-2026-001', first_name: 'Awa', last_name: 'Mballa', email: 'awa.mballa@sigis.cm', academic_year: '2026-2027', documents_count: 4 },
  { id: 2, matricule: 'SIGIS-2026-002', first_name: 'Marie', last_name: 'Fotso', email: 'marie.fotso@sigis.cm', academic_year: '2026-2027', documents_count: 3 },
  { id: 3, matricule: 'SIGIS-2026-003', first_name: 'Paul', last_name: 'Essomba', email: 'paul.essomba@sigis.cm', academic_year: '2026-2027', documents_count: 5 },
  { id: 4, matricule: 'SIGIS-2025-014', first_name: 'Léa', last_name: 'Ndongo', email: 'lea.ndongo@sigis.cm', academic_year: '2025-2026', documents_count: 2 },
  { id: 5, matricule: 'SIGIS-2025-018', first_name: 'Serge', last_name: 'Ngando', email: 'serge.ngando@sigis.cm', academic_year: '2025-2026', documents_count: 1 },
  { id: 6, matricule: 'SIGIS-2026-006', first_name: 'Chantal', last_name: 'Biya', email: 'chantal.biya@sigis.cm', academic_year: '2026-2027', documents_count: 2 },
  { id: 7, matricule: 'SIGIS-2025-021', first_name: 'Hervé', last_name: 'Mbarga', email: 'herve.mbarga@sigis.cm', academic_year: '2025-2026', documents_count: 3 },
]

export const documentsFixture: StudentDocument[] = [
  { id: 1, title: 'Acte de naissance', student: 1, student_name: 'Awa Mballa', file_name: 'acte_naissance.pdf', size: 240000, uploaded_at: '2026-12-16T09:00:00Z', status: 'PENDING' },
  { id: 2, title: 'Diplôme BAC', student: 4, student_name: 'Léa Ndongo', file_name: 'diplome_bac.pdf', size: 510000, uploaded_at: '2026-12-15T14:20:00Z', status: 'PENDING' },
  { id: 3, title: 'Pièce d’identité', student: 5, student_name: 'Serge Ngando', file_name: 'cni_ngando.jpg', size: 180000, uploaded_at: '2026-12-14T10:30:00Z', status: 'VALIDATED' },
  { id: 4, title: 'Certificat de résidence', student: 2, student_name: 'Marie Fotso', file_name: 'certificat.pdf', size: 130000, uploaded_at: '2026-12-12T08:00:00Z', status: 'REJECTED' },
  { id: 5, title: 'Relevé de notes BAC', student: 3, student_name: 'Paul Essomba', file_name: 'releve_bac.pdf', size: 320000, uploaded_at: '2026-12-10T16:00:00Z', status: 'VALIDATED' },
]

export const teachingUnitsFixture: TeachingUnit[] = [
  { id: 1, code: 'MATH101', name: 'Mathématiques générales', credits: 4, teacher: 'Paul Essomba' },
  { id: 2, code: 'INFO201', name: 'Algorithmique et programmation', credits: 5, teacher: 'Marie Fotso' },
  { id: 3, code: 'DROIT101', name: 'Droit civil', credits: 3, teacher: 'Serge Ngando' },
  { id: 4, code: 'FRAN101', name: 'Français et communication', credits: 2, teacher: 'Chantal Biya' },
  { id: 5, code: 'ANG101', name: 'Anglais technique', credits: 2, teacher: 'Hervé Mbarga' },
]

export const enrollmentsFixture: Enrollment[] = [
  { id: 1, student: 1, student_name: 'Awa Mballa', teaching_unit: 1, unit_name: 'Mathématiques générales', academic_year: '2026-2027', status: 'ACTIVE' },
  { id: 2, student: 1, student_name: 'Awa Mballa', teaching_unit: 2, unit_name: 'Algorithmique et programmation', academic_year: '2026-2027', status: 'ACTIVE' },
  { id: 3, student: 2, student_name: 'Marie Fotso', teaching_unit: 1, unit_name: 'Mathématiques générales', academic_year: '2026-2027', status: 'ACTIVE' },
  { id: 4, student: 4, student_name: 'Léa Ndongo', teaching_unit: 3, unit_name: 'Droit civil', academic_year: '2025-2026', status: 'ACTIVE' },
  { id: 5, student: 4, student_name: 'Léa Ndongo', teaching_unit: 4, unit_name: 'Français et communication', academic_year: '2025-2026', status: 'CLOSED' },
  { id: 6, student: 5, student_name: 'Serge Ngando', teaching_unit: 5, unit_name: 'Anglais technique', academic_year: '2025-2026', status: 'ACTIVE' },
]

export const gradesFixture: Grade[] = [
  { id: 1, enrollment: 1, student_name: 'Awa Mballa', unit_name: 'Mathématiques générales', value: '15.50', updated_at: '2026-12-10T10:00:00Z' },
  { id: 2, enrollment: 2, student_name: 'Awa Mballa', unit_name: 'Algorithmique et programmation', value: '12.75', updated_at: '2026-12-11T11:00:00Z' },
  { id: 3, enrollment: 3, student_name: 'Marie Fotso', unit_name: 'Mathématiques générales', value: '18.00', updated_at: '2026-12-09T09:00:00Z' },
  { id: 4, enrollment: 4, student_name: 'Léa Ndongo', unit_name: 'Droit civil', value: '14.25', updated_at: '2026-12-08T14:00:00Z' },
  { id: 5, enrollment: 5, student_name: 'Léa Ndongo', unit_name: 'Français et communication', value: '11.50', updated_at: '2026-12-07T16:00:00Z' },
  { id: 6, enrollment: 6, student_name: 'Serge Ngando', unit_name: 'Anglais technique', value: '9.00', updated_at: '2026-12-06T12:00:00Z' },
]

export const transcriptsFixture: Transcript[] = [
  {
    id: 1, student: 1, student_name: 'Awa Mballa', academic_year: '2026-2027', average: '14.13', credits: 9,
    lines: [
      { code: 'MATH101', name: 'Mathématiques générales', credits: 4, value: '15.50' },
      { code: 'INFO201', name: 'Algorithmique et programmation', credits: 5, value: '12.75' },
    ],
  },
  {
    id: 2, student: 2, student_name: 'Marie Fotso', academic_year: '2026-2027', average: '18.00', credits: 4,
    lines: [{ code: 'MATH101', name: 'Mathématiques générales', credits: 4, value: '18.00' }],
  },
  {
    id: 3, student: 4, student_name: 'Léa Ndongo', academic_year: '2025-2026', average: '13.08', credits: 6,
    lines: [
      { code: 'DROIT101', name: 'Droit civil', credits: 3, value: '14.25' },
      { code: 'FRAN101', name: 'Français et communication', credits: 3, value: '11.50' },
    ],
  },
  {
    id: 4, student: 5, student_name: 'Serge Ngando', academic_year: '2025-2026', average: '9.00', credits: 2,
    lines: [{ code: 'ANG101', name: 'Anglais technique', credits: 2, value: '9.00' }],
  },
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
