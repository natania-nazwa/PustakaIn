import { getLocalIsoDate } from './returnRecords'

export type LoanRecord = {
  id: number
  name: string
  className: string
  title: string
  quantity: number
  date: string
  due: string
  status: 'Menunggu' | 'Dipinjam' | 'Dikembalikan' | 'Ditolak'
}

export const loanRecordsStorageKey = 'pustakain-loan-records'

const initialLoanRecords: LoanRecord[] = [
  { id: 201, name: 'Budi Santoso', className: 'XII RPL 2', title: 'Laskar Pelangi', quantity: 1, date: '2026-12-30', due: '2027-01-06', status: 'Menunggu' },
  { id: 202, name: 'Siti Aisyah', className: 'X RPL 1', title: 'Pemrograman Web', quantity: 1, date: '2026-12-30', due: '2027-01-06', status: 'Menunggu' },
  { id: 203, name: 'Dimas Pratama', className: 'XI TKJ 1', title: 'Laut Bercerita', quantity: 1, date: '2026-12-27', due: '2027-01-03', status: 'Dipinjam' },
  { id: 204, name: 'Nadia Putri', className: 'XII RPL 1', title: 'Sejarah Nusantara', quantity: 1, date: '2026-12-24', due: '2026-12-31', status: 'Dipinjam' },
]

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

function isLoanRecord(value: unknown): value is LoanRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'number'
    && Number.isInteger(record.id)
    && typeof record.name === 'string'
    && typeof record.className === 'string'
    && typeof record.title === 'string'
    && typeof record.quantity === 'number'
    && Number.isInteger(record.quantity)
    && record.quantity > 0
    && isIsoDate(record.date)
    && isIsoDate(record.due)
    && (record.status === 'Menunggu' || record.status === 'Dipinjam' || record.status === 'Dikembalikan' || record.status === 'Ditolak')
}

export function readLoanRecords(): LoanRecord[] {
  const stored = localStorage.getItem(loanRecordsStorageKey)
  if (stored === null) return initialLoanRecords

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isLoanRecord)) {
    throw new Error('Data peminjaman tersimpan memiliki format yang tidak valid.')
  }
  return parsed
}

export function writeLoanRecords(records: LoanRecord[]) {
  localStorage.setItem(loanRecordsStorageKey, JSON.stringify(records))
}

export function subscribeToLoanRecords(onChange: (records: LoanRecord[]) => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === loanRecordsStorageKey) onChange(readLoanRecords())
  }
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}

export function getLoanStatus(record: LoanRecord, today = getLocalIsoDate()) {
  return record.status === 'Dipinjam' && record.due < today ? 'Terlambat' : record.status
}
