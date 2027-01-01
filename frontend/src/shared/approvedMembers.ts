export type ApprovedMemberRecord = {
  id: string
  sourceId: number
  name: string
  email: string
  type: 'Siswa' | 'Staf' | 'Eksternal'
  number: string
  className: string
  registeredAt: string
}

export const approvedMembersStorageKey = 'pustakain-approved-members'

const initialApprovedMembers: ApprovedMemberRecord[] = [
  { id: 'AG-002', sourceId: 2, name: 'Budi Santoso', email: 'budi.santoso@sekolah.sch.id', type: 'Siswa', number: 'AG-002', className: 'XII RPL 2', registeredAt: '2025-09-01' },
  { id: 'AG-003', sourceId: 3, name: 'Siti Aisyah', email: 'siti.aisyah@sekolah.sch.id', type: 'Siswa', number: 'AG-003', className: 'X RPL 1', registeredAt: '2025-09-15' },
]

function isApprovedMemberRecord(value: unknown): value is ApprovedMemberRecord {
  if (typeof value !== 'object' || value === null) return false
  const member = value as Record<string, unknown>
  return typeof member.id === 'string'
    && typeof member.sourceId === 'number'
    && Number.isInteger(member.sourceId)
    && typeof member.name === 'string'
    && typeof member.email === 'string'
    && (member.type === 'Siswa' || member.type === 'Staf' || member.type === 'Eksternal')
    && typeof member.number === 'string'
    && typeof member.className === 'string'
    && typeof member.registeredAt === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(member.registeredAt)
}

export function readApprovedMembers(): ApprovedMemberRecord[] {
  const stored = localStorage.getItem(approvedMembersStorageKey)
  if (stored === null) return initialApprovedMembers

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isApprovedMemberRecord)) {
    throw new Error('Data anggota disetujui tersimpan memiliki format yang tidak valid.')
  }
  return parsed
}

export function writeApprovedMembers(members: ApprovedMemberRecord[]) {
  localStorage.setItem(approvedMembersStorageKey, JSON.stringify(members))
}

export function subscribeToApprovedMembers(onChange: (members: ApprovedMemberRecord[]) => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === approvedMembersStorageKey) onChange(readApprovedMembers())
  }
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}
