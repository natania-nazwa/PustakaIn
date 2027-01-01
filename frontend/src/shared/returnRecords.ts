export type ReturnRecord = {
  id: string
  memberName: string
  memberId: string
  className: string
  bookTitle: string
  bookCode: string
  quantity: number
  loanDate: string
  dueDate: string
  returnedAt: string
  bookCondition: string
}

export const returnRecordsStorageKey = 'pustakain-return-records'

const initialReturnRecords: ReturnRecord[] = [
  { id: 'seed-bunga-lestari', memberName: 'Bunga Lestari', memberId: 'AG-002', className: 'XII RPL 1', bookTitle: 'Bumi Manusia', bookCode: 'BK-002', quantity: 2, loanDate: '2026-12-23', dueDate: '2026-12-30', returnedAt: '2026-12-30', bookCondition: 'Baik' },
  { id: 'seed-andi-pratama', memberName: 'Andi Pratama', memberId: 'AG-003', className: 'XI TKJ 1', bookTitle: 'Laskar Pelangi', bookCode: 'BK-001', quantity: 1, loanDate: '2026-12-20', dueDate: '2026-12-27', returnedAt: '2026-12-29', bookCondition: 'Baik' },
  { id: 'seed-nadia-putri', memberName: 'Nadia Putri', memberId: 'AG-005', className: 'XI IPS 1', bookTitle: 'Laut Bercerita', bookCode: 'BK-003', quantity: 3, loanDate: '2026-12-21', dueDate: '2026-12-28', returnedAt: '2026-12-28', bookCondition: 'Baik' },
  { id: 'seed-dewi-kartika', memberName: 'Dewi Kartika', memberId: 'STF-024', className: 'Guru Bahasa', bookTitle: 'Atomic Habits', bookCode: 'BK-004', quantity: 1, loanDate: '2026-12-19', dueDate: '2026-12-26', returnedAt: '2026-12-27', bookCondition: 'Baik' },
]

function isReturnRecord(value: unknown): value is ReturnRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'string'
    && typeof record.memberName === 'string'
    && typeof record.memberId === 'string'
    && typeof record.className === 'string'
    && typeof record.bookTitle === 'string'
    && typeof record.bookCode === 'string'
    && typeof record.quantity === 'number'
    && Number.isInteger(record.quantity)
    && record.quantity > 0
    && isIsoDate(record.loanDate)
    && isIsoDate(record.dueDate)
    && isIsoDate(record.returnedAt)
    && typeof record.bookCondition === 'string'
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

export function readReturnRecords(): ReturnRecord[] {
  const stored = localStorage.getItem(returnRecordsStorageKey)
  if (stored === null) return initialReturnRecords

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isReturnRecord)) {
    throw new Error('Data pengembalian tersimpan memiliki format yang tidak valid.')
  }
  return parsed
}

export function writeReturnRecords(records: ReturnRecord[]) {
  localStorage.setItem(returnRecordsStorageKey, JSON.stringify(records))
}

export function subscribeToReturnRecords(onChange: (records: ReturnRecord[]) => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === returnRecordsStorageKey) onChange(readReturnRecords())
  }
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}

export function toIsoDate(value: string): string {
  if (isIsoDate(value)) return value
  const match = value.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/)
  if (!match) throw new Error(`Format tanggal tidak dikenali: ${value}`)

  const months: Record<string, number> = {
    jan: 0, januari: 0, feb: 1, februari: 1, mar: 2, maret: 2, apr: 3, april: 3,
    mei: 4, jun: 5, juni: 5, jul: 6, juli: 6, agu: 7, agustus: 7, sep: 8, september: 8,
    okt: 9, oktober: 9, nov: 10, november: 10, des: 11, desember: 11,
  }
  const month = months[match[2].toLocaleLowerCase('id')]
  if (month === undefined) throw new Error(`Bulan pada tanggal tidak dikenali: ${value}`)

  const day = Number(match[1])
  const year = Number(match[3])
  const date = new Date(Date.UTC(year, month, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) {
    throw new Error(`Tanggal tidak valid: ${value}`)
  }
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function formatIsoDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function getReturnDelayDays(record: Pick<ReturnRecord, 'dueDate' | 'returnedAt'>) {
  const due = Date.parse(`${record.dueDate}T00:00:00Z`)
  const returned = Date.parse(`${record.returnedAt}T00:00:00Z`)
  return Math.max(0, Math.floor((returned - due) / 86_400_000))
}

export function getLocalIsoDate() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
