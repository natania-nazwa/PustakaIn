import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  Bell,
  Bookmark,
  BookCopy,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Clock3,
  CircleDot,
  Eye,
  EyeOff,
  FileBarChart,
  FileText,
  Filter,
  Globe2,
  GraduationCap,
  Hourglass,
  House,
  ImagePlus,
  Info,
  Landmark,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  Mail,
  LogOut,
  Layers3,
  Menu,
  Music2,
  Plus,
  CalendarDays,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Tags,
  Undo2,
  UserCheck,
  UserRound,
  UsersRound,
  X,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { readApprovedMembers, subscribeToApprovedMembers, writeApprovedMembers } from '../shared/approvedMembers'
import type { ApprovedMemberRecord } from '../shared/approvedMembers'
import { apiRequest, librarianTokenKey } from '../shared/api'
import { getLoanStatus, readLoanRecords, subscribeToLoanRecords, writeLoanRecords } from '../shared/loanRecords'
import type { LoanRecord as Loan } from '../shared/loanRecords'
import { formatIsoDate, getLocalIsoDate, getReturnDelayDays, readReturnRecords, subscribeToReturnRecords, toIsoDate, writeReturnRecords } from '../shared/returnRecords'
import type { ReturnRecord } from '../shared/returnRecords'
import './PustakawanApp.css'

type MenuId =
  | 'dashboard'
  | 'books'
  | 'copies'
  | 'categories'
  | 'genres'
  | 'shelves'
  | 'members'
  | 'verification'
  | 'requests'
  | 'active'
  | 'returns'
  | 'history'
  | 'reports'
  | 'searches'
  | 'profile'

type Book = {
  id: number
  title: string
  author: string
  category: string
  year: number
  shelf: string
  copies: number
  genre?: string
  publisher?: string
  description?: string
  language?: string
  cover?: string
}

type Copy = {
  id: number
  code: string
  bookId: number
  condition: string
  status: 'Tersedia' | 'Dipinjam' | 'Perawatan'
}

type Member = {
  id: number
  name: string
  email: string
  type: 'Siswa' | 'Guru' | 'Staf' | 'Mahasiswa' | 'Umum' | 'Eksternal'
  number: string
  status: 'Aktif' | 'Menunggu' | 'Ditolak'
  registrationId?: number
  identityNumber?: string
  gender?: string
  dateOfBirth?: string
  institution?: string
  classOrJob?: string
  phone?: string
  address?: string
  rejectionReason?: string
}

type RegistrationRecord = {
  id: number
  name: string
  identity_number: string
  gender: string
  date_of_birth: string
  user_type: Exclude<Member['type'], 'Eksternal'>
  institution: string | null
  class_or_job: string | null
  phone: string
  email: string | null
  address: string
  status: 'pending' | 'approved' | 'rejected'
  member_number: string | null
  rejection_reason: string | null
}

function mapRegistration(record: RegistrationRecord): Member {
  return {
    id: -record.id,
    registrationId: record.id,
    name: record.name,
    email: record.email ?? '',
    type: record.user_type,
    number: record.member_number ?? record.class_or_job ?? record.identity_number,
    status: record.status === 'approved' ? 'Aktif' : record.status === 'rejected' ? 'Ditolak' : 'Menunggu',
    identityNumber: record.identity_number,
    gender: record.gender,
    dateOfBirth: record.date_of_birth,
    institution: record.institution ?? undefined,
    classOrJob: record.class_or_job ?? undefined,
    phone: record.phone,
    address: record.address,
    rejectionReason: record.rejection_reason ?? undefined,
  }
}

type Transaction = {
  id: number
  name: string
  title: string
  quantity?: number
  action: string
  date: string
  status: string
}

type SearchLog = {
  term: string
  count: number
  result: number
  date: string
}

type CatalogKind = 'categories' | 'authors' | 'genres' | 'shelves'

type CatalogEntry = {
  id: number
  name: string
  description?: string
  active?: boolean
  country?: string
  birthDate?: string
  photo?: string
  code?: string
  location?: string
  capacity?: number
}

type CompactFilterOption = {
  value: string
  label: string
  icon: LucideIcon
}

type DeleteTarget = {
  kind: 'book' | 'copy' | 'member' | CatalogKind
  id: number
  name: string
}

type NavItem = {
  id: MenuId
  label: string
  icon: LucideIcon
  group: string
}

const navigation: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Menu utama' },
  { id: 'books', label: 'Data Buku', icon: BookOpen, group: 'Manajemen koleksi' },
  { id: 'copies', label: 'Data Eksemplar', icon: BookCopy, group: 'Manajemen koleksi' },
  { id: 'categories', label: 'Kategori Buku', icon: Tags, group: 'Manajemen koleksi' },
  { id: 'genres', label: 'Genre Buku', icon: Music2, group: 'Manajemen koleksi' },
  { id: 'shelves', label: 'Data Rak', icon: MapPin, group: 'Manajemen koleksi' },
  { id: 'members', label: 'Data Anggota', icon: UsersRound, group: 'Manajemen anggota' },
  { id: 'verification', label: 'Verifikasi Anggota', icon: UserCheck, group: 'Manajemen anggota' },
  { id: 'requests', label: 'Pengajuan Peminjaman', icon: CheckCircle2, group: 'Sirkulasi buku' },
  { id: 'active', label: 'Peminjaman Aktif', icon: Clock3, group: 'Sirkulasi buku' },
  { id: 'returns', label: 'Pengembalian Buku', icon: Undo2, group: 'Sirkulasi buku' },
  { id: 'history', label: 'Riwayat Transaksi', icon: Activity, group: 'Sirkulasi buku' },
  { id: 'reports', label: 'Laporan Perpustakaan', icon: FileBarChart, group: 'Laporan' },
  { id: 'searches', label: 'Statistik Pencarian', icon: Search, group: 'Laporan' },
]

const initialBooks: Book[] = [
  { id: 1, title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Novel', year: 2005, shelf: 'A-01', copies: 12 },
  { id: 2, title: 'Bung Karno Penyambung Lidah Rakyat', author: 'Cindy Adams', category: 'Biografi', year: 2014, shelf: 'B-03', copies: 8 },
  { id: 3, title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Novel', year: 2017, shelf: 'A-04', copies: 10 },
  { id: 4, title: 'Pemrograman Web', author: 'Abdul Kadir', category: 'Teknologi', year: 2022, shelf: 'C-02', copies: 6 },
  { id: 5, title: 'Sejarah Nusantara', author: 'M. Yamin', category: 'Sejarah', year: 2018, shelf: 'B-01', copies: 9 },
]

const initialCategories: CatalogEntry[] = [
  { id: 1, name: 'Fiksi', description: 'Cerita imajinasi dan rekaan.', active: true },
  { id: 2, name: 'Nonfiksi', description: 'Buku berdasarkan fakta dan kenyataan.', active: true },
  { id: 3, name: 'Pendidikan', description: 'Buku pembelajaran dan pengembangan ilmu.', active: true },
  { id: 4, name: 'Agama', description: 'Buku keagamaan dan spiritualitas.', active: true },
  { id: 5, name: 'Sejarah', description: 'Catatan peristiwa dan sejarah.', active: true },
  { id: 6, name: 'Teknologi', description: 'Ilmu komputer dan teknologi.', active: true },
  { id: 7, name: 'Novel', description: 'Karya prosa fiksi dalam bentuk panjang.', active: true },
  { id: 8, name: 'Biografi', description: 'Kisah hidup tokoh dan figur.', active: true },
]

const initialAuthors: CatalogEntry[] = [
  { id: 1, name: 'Andrea Hirata', country: 'Indonesia' },
  { id: 2, name: 'Cindy Adams', country: 'Amerika Serikat' },
  { id: 3, name: 'Leila S. Chudori', country: 'Indonesia' },
  { id: 4, name: 'Abdul Kadir', country: 'Indonesia' },
  { id: 5, name: 'M. Yamin', country: 'Indonesia' },
  { id: 6, name: 'Tere Liye', country: 'Indonesia' },
  { id: 7, name: 'J.K. Rowling', country: 'Inggris' },
]

const initialGenres: CatalogEntry[] = [
  { id: 1, name: 'Romantis', description: 'Kisah tentang hubungan dan percintaan.' },
  { id: 2, name: 'Misteri', description: 'Cerita penuh teka-teki dan penyelidikan.' },
  { id: 3, name: 'Fantasi', description: 'Kisah dunia dan peristiwa imajinatif.' },
  { id: 4, name: 'Petualangan', description: 'Kisah perjalanan dan penjelajahan.' },
]

const initialShelves: CatalogEntry[] = [
  { id: 1, code: 'A-01', name: 'Rak Novel', location: 'Lantai 1', capacity: 50, description: 'Koleksi novel.' },
  { id: 2, code: 'B-01', name: 'Rak Sejarah', location: 'Lantai 1', capacity: 40, description: 'Koleksi sejarah.' },
  { id: 3, code: 'C-02', name: 'Rak Teknologi', location: 'Lantai 2', capacity: 60, description: 'Koleksi teknologi.' },
  { id: 4, code: 'B-03', name: 'Rak Biografi', location: 'Lantai 1', capacity: 35, description: 'Koleksi biografi.' },
  { id: 5, code: 'A-04', name: 'Rak Fiksi', location: 'Lantai 1', capacity: 45, description: 'Koleksi fiksi.' },
]

const initialCopies: Copy[] = [
  { id: 1, code: 'BK-001-01', bookId: 1, condition: 'Baik', status: 'Tersedia' },
  { id: 2, code: 'BK-001-02', bookId: 1, condition: 'Baik', status: 'Dipinjam' },
  { id: 3, code: 'BK-002-01', bookId: 2, condition: 'Baik', status: 'Tersedia' },
  { id: 4, code: 'BK-003-01', bookId: 3, condition: 'Baik', status: 'Dipinjam' },
  { id: 5, code: 'BK-004-01', bookId: 4, condition: 'Baik', status: 'Tersedia' },
  { id: 6, code: 'BK-005-01', bookId: 5, condition: 'Baik', status: 'Dipinjam' },
]

const initialMembers: Member[] = [
  { id: 1, name: 'Rani Putri', email: 'rani.putri@sekolah.sch.id', type: 'Siswa', number: 'XI RPL 1', status: 'Menunggu' },
  { id: 2, name: 'Budi Santoso', email: 'budi.santoso@sekolah.sch.id', type: 'Siswa', number: 'XII RPL 2', status: 'Aktif' },
  { id: 3, name: 'Siti Aisyah', email: 'siti.aisyah@sekolah.sch.id', type: 'Siswa', number: 'X RPL 1', status: 'Aktif' },
  { id: 4, name: 'Dewi Kartika', email: 'dewi.kartika@sekolah.sch.id', type: 'Staf', number: 'STF-024', status: 'Menunggu' },
]

const initialTransactions: Transaction[] = [
  { id: 1, name: 'Dimas Pratama', title: 'Laut Bercerita', quantity: 1, action: 'Peminjaman disetujui', date: '30 Des 2026, 09.20', status: 'Dipinjam' },
  { id: 2, name: 'Nadia Putri', title: 'Sejarah Nusantara', quantity: 1, action: 'Peminjaman disetujui', date: '30 Des 2026, 08.45', status: 'Dipinjam' },
  { id: 3, name: 'Siti Aisyah', title: 'Bung Karno Penyambung Lidah Rakyat', quantity: 1, action: 'Buku dikembalikan', date: '29 Des 2026, 14.10', status: 'Selesai' },
  { id: 4, name: 'Rani Putri', title: 'Pendaftaran anggota', action: 'Pendaftaran diterima', date: '29 Des 2026, 13.00', status: 'Menunggu' },
]

const initialSearches: SearchLog[] = [
  { term: 'Laskar Pelangi', count: 126, result: 3, date: 'Hari ini' },
  { term: 'Buku sejarah Indonesia', count: 94, result: 8, date: 'Hari ini' },
  { term: 'Pemrograman web', count: 78, result: 4, date: 'Kemarin' },
  { term: 'Novel remaja', count: 63, result: 12, date: 'Kemarin' },
  { term: 'Bung Karno', count: 51, result: 2, date: '28 Des 2026' },
]

const menuTitles: Record<MenuId, string> = {
  dashboard: 'Dashboard',
  books: 'Data Buku',
  copies: 'Data Eksemplar',
  categories: 'Kategori Buku',
  genres: 'Genre Buku',
  shelves: 'Data Rak',
  members: 'Data Anggota',
  verification: 'Verifikasi Anggota',
  requests: 'Pengajuan Peminjaman',
  active: 'Peminjaman Aktif',
  returns: 'Pengembalian Buku',
  history: 'Riwayat Transaksi',
  reports: 'Laporan Perpustakaan',
  searches: 'Statistik Pencarian',
  profile: 'Profil Saya',
}

const authKey = 'pustakain-pustakawan-session'
const roleKey = 'pustakain-session-role'
const librarianNameKey = 'pustakain-librarian-name'

function readAuth() {
  try {
    return localStorage.getItem(authKey) === 'signed-in'
      && localStorage.getItem(roleKey) === 'pustakawan'
      && Boolean(localStorage.getItem(librarianTokenKey))
  } catch {
    return false
  }
}

function readLibrarianName() {
  try {
    return localStorage.getItem(librarianNameKey) ?? 'Pustakawan'
  } catch {
    return 'Pustakawan'
  }
}

function parseMenu(pathname: string): MenuId {
  const slug = pathname.split('/')[2] as MenuId | undefined
  return slug && slug in menuTitles ? slug : 'dashboard'
}

export default function PustakawanApp() {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const [signedIn, setSignedIn] = useState(readAuth)
  const [librarianName, setLibrarianName] = useState(readLibrarianName)
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  const [topbarMenuOpen, setTopbarMenuOpen] = useState(false)
  const [books, setBooks] = useState(initialBooks)
  const [approvedMembers, setApprovedMembers] = useState(readApprovedMembers)
  const [members, setMembers] = useState<Member[]>(() => {
    const approvedMemberIds = new Set(approvedMembers.map((member) => member.sourceId))
    return initialMembers.map((member) => (
      approvedMemberIds.has(member.id) ? { ...member, status: 'Aktif' } : member
    ))
  })
  const [returnRecords, setReturnRecords] = useState(readReturnRecords)
  const returnedLoanIds = new Set(returnRecords.map((record) => record.id))
  const returnedCopyCodes = new Set(returnRecords.map((record) => record.bookCode))
  const [copies, setCopies] = useState<Copy[]>(() => initialCopies.map((copy) => (
    returnedCopyCodes.has(copy.code) ? { ...copy, status: 'Tersedia' } : copy
  )))
  const [categories, setCategories] = useState(initialCategories)
  const [, setAuthors] = useState(initialAuthors)
  const [genres, setGenres] = useState(initialGenres)
  const [shelves, setShelves] = useState(initialShelves)
  const [loans, setLoans] = useState<Loan[]>(() => readLoanRecords().map((loan) => (
    returnedLoanIds.has(`loan-${loan.id}`) ? { ...loan, status: 'Dikembalikan' } : loan
  )))
  const [transactions, setTransactions] = useState(initialTransactions)
  const [searches] = useState(initialSearches)
  const [bookDialog, setBookDialog] = useState<Book | null | undefined>(undefined)
  const [previewBook, setPreviewBook] = useState<Book | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [memberSearch, setMemberSearch] = useState('')
  const [searchFilter, setSearchFilter] = useState('')
  const [apiFeedback, setApiFeedback] = useState<{ message: string; tone: 'error' | 'success' | 'warning' } | null>(null)
  useEffect(() => subscribeToApprovedMembers((records) => {
    setApprovedMembers(records)
    const savedIds = new Set(records.map((member) => member.sourceId))
    setMembers((current) => current.map((member) => (
      savedIds.has(member.id) ? { ...member, status: 'Aktif' } : member
    )))
  }), [])
  useEffect(() => {
    if (!signedIn) return

    let active = true
    const refreshRegistrations = () => apiRequest<{ data: RegistrationRecord[] }>('/librarian/member-registrations')
      .then(({ data }) => {
        if (active) {
          setMembers((current) => [...current.filter((member) => member.registrationId === undefined), ...data.map(mapRegistration)])
          setApiFeedback((current) => current?.tone === 'error' ? null : current)
        }
      })
      .catch((error: unknown) => {
        if (active) setApiFeedback({ message: error instanceof Error ? error.message : 'Data pendaftaran gagal dimuat.', tone: 'error' })
      })
    void refreshRegistrations()
    const refreshInterval = window.setInterval(() => { void refreshRegistrations() }, 30_000)

    return () => {
      active = false
      window.clearInterval(refreshInterval)
    }
  }, [signedIn])
  useEffect(() => subscribeToLoanRecords((records) => {
    const savedLoanIds = new Set(returnRecords.map((record) => record.id))
    setLoans(records.map((loan) => (
      savedLoanIds.has(`loan-${loan.id}`) ? { ...loan, status: 'Dikembalikan' } : loan
    )))
  }), [returnRecords])
  useEffect(() => subscribeToReturnRecords((records) => {
    setReturnRecords(records)
    const savedLoanIds = new Set(records.map((record) => record.id))
    const savedCopyCodes = new Set(records.map((record) => record.bookCode))
    const updatedLoans = loans.map((loan) => (
      savedLoanIds.has(`loan-${loan.id}`) ? { ...loan, status: 'Dikembalikan' } : loan
    ))
    writeLoanRecords(updatedLoans)
    setLoans(updatedLoans)
    setCopies((current) => current.map((copy) => (
      savedCopyCodes.has(copy.code) ? { ...copy, status: 'Tersedia' } : copy
    )))
  }), [loans])
  const isRegister = location.pathname.endsWith('/register')
  useEffect(() => {
    if (isRegister) routerNavigate('/login', { replace: true })
  }, [isRegister, routerNavigate])
  const activeMenu = parseMenu(location.pathname)
  const librarianInitials = librarianName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.slice(0, 1)).join('').toUpperCase()
  const compactTopbar = activeMenu === 'books'
    || activeMenu === 'copies'
    || activeMenu === 'categories'
    || activeMenu === 'genres'
    || activeMenu === 'shelves'
    || activeMenu === 'members'
    || activeMenu === 'verification'
    || activeMenu === 'requests'
    || activeMenu === 'active'
    || activeMenu === 'returns'
    || activeMenu === 'history'
    || activeMenu === 'reports'
    || activeMenu === 'searches'

  function navigate(nextPath: string) {
    routerNavigate(nextPath)
    setMobileSidebar(false)
    setProfileMenuOpen(false)
    setTopbarMenuOpen(false)
  }

  async function signIn(email: string, password: string, isRegister: boolean): Promise<string | null> {
    if (isRegister) {
      return 'Akun pustakawan hanya dapat dibuat oleh administrator sistem.'
    }

    try {
      const response = await apiRequest<{ token: string; name: string; role: 'anggota' | 'pustakawan' | 'pimpinan' }>('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem(librarianTokenKey, response.token)
      localStorage.setItem(librarianNameKey, response.name)
      localStorage.setItem(authKey, 'signed-in')
      localStorage.setItem(roleKey, response.role)
      if (response.role === 'pimpinan') {
        navigate('/pimpinan/dashboard')
      } else if (response.role === 'anggota') {
        navigate('/beranda')
      } else {
        setLibrarianName(response.name)
        setSignedIn(true)
        navigate('/pustakawan/dashboard')
      }
      return null
    } catch (error) {
      return error instanceof Error ? error.message : 'Email atau kata sandi tidak sesuai.'
    }
  }

  async function signOut() {
    try {
      await apiRequest<{ message: string }>('/librarian/logout', { method: 'POST' })
    } catch (error) {
      setApiFeedback({ message: error instanceof Error ? error.message : 'Logout gagal. Coba lagi.', tone: 'error' })
      setLogoutConfirmOpen(false)
      return
    }

    localStorage.removeItem(librarianTokenKey)
    localStorage.removeItem(librarianNameKey)
    localStorage.removeItem(authKey)
    localStorage.removeItem(roleKey)
    setSignedIn(false)
    setLogoutConfirmOpen(false)
    setProfileMenuOpen(false)
    setTopbarMenuOpen(false)
    navigate('/login')
  }

  function requestSignOut() {
    setProfileMenuOpen(false)
    setTopbarMenuOpen(false)
    setLogoutConfirmOpen(true)
  }

  function saveCatalogEntry(kind: CatalogKind, entry: CatalogEntry) {
    const update = (current: CatalogEntry[]) => entry.id
      ? current.map((item) => item.id === entry.id ? entry : item)
      : [...current, { ...entry, id: Date.now() }]
    if (kind === 'categories') setCategories(update)
    if (kind === 'authors') setAuthors(update)
    if (kind === 'genres') setGenres(update)
    if (kind === 'shelves') setShelves(update)
  }

  function deleteCatalogEntry(kind: CatalogKind, id: number) {
    const remove = (current: CatalogEntry[]) => current.filter((entry) => entry.id !== id)
    if (kind === 'categories') setCategories(remove)
    if (kind === 'authors') setAuthors(remove)
    if (kind === 'genres') setGenres(remove)
    if (kind === 'shelves') setShelves(remove)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'book') {
      setBooks((current) => current.filter((book) => book.id !== deleteTarget.id))
    } else if (deleteTarget.kind === 'copy') {
      setCopies((current) => current.filter((copy) => copy.id !== deleteTarget.id))
    } else if (deleteTarget.kind === 'member') {
      const member = members.find((item) => item.id === deleteTarget.id)
      if (member?.registrationId !== undefined) {
        try {
          await apiRequest<{ message: string }>(`/librarian/member-registrations/${member.registrationId}`, { method: 'DELETE' })
        } catch (error) {
          setApiFeedback({ message: error instanceof Error ? error.message : 'Data anggota gagal dihapus.', tone: 'error' })
          return
        }
      } else {
        const updatedApprovedMembers = approvedMembers.filter((item) => item.sourceId !== deleteTarget.id)
        writeApprovedMembers(updatedApprovedMembers)
        setApprovedMembers(updatedApprovedMembers)
      }
      setMembers((current) => current.filter((member) => member.id !== deleteTarget.id))
    } else {
      deleteCatalogEntry(deleteTarget.kind, deleteTarget.id)
    }
    setDeleteTarget(null)
  }

  function addTransaction(name: string, title: string, action: string, status: string, quantity?: number) {
    setTransactions((current) => [{
      id: Date.now(),
      name,
      title,
      quantity,
      action,
      date: 'Baru saja',
      status,
    }, ...current])
  }

  async function updateMember(id: number, status: Member['status'], rejectionReason?: string) {
    const member = members.find((item) => item.id === id)
    if (!member) return

    if (member.registrationId !== undefined) {
      try {
        const response = await apiRequest<{
          data: RegistrationRecord
          notification_sent: boolean
          message: string
        }>(`/librarian/member-registrations/${member.registrationId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: status === 'Aktif' ? 'approved' : 'rejected',
            rejection_reason: rejectionReason,
          }),
        })
        setMembers((current) => current.map((item) => item.registrationId === member.registrationId ? mapRegistration(response.data) : item))
        setApiFeedback({
          message: response.message,
          tone: response.notification_sent ? 'success' : member.email ? 'warning' : 'success',
        })
        addTransaction(
          member.name,
          'Pendaftaran anggota',
          status === 'Aktif' ? 'Pendaftaran disetujui' : 'Pendaftaran ditolak',
          status,
        )
      } catch (error) {
        setApiFeedback({ message: error instanceof Error ? error.message : 'Status pendaftaran gagal diperbarui.', tone: 'error' })
      }
      return
    }

    if (status === 'Aktif' || status === 'Ditolak') {
      const memberCode = `${member.type === 'Siswa' ? 'AG' : member.type === 'Staf' ? 'STF' : 'EXT'}-${String(member.id).padStart(3, '0')}`
      const updatedApprovedMembers: ApprovedMemberRecord[] = status === 'Aktif'
        ? [{
            id: memberCode,
            sourceId: member.id,
            name: member.name,
            email: member.email,
            type: member.type,
            number: memberCode,
            className: member.type === 'Siswa' ? member.number : member.type,
            registeredAt: getLocalIsoDate(),
          }, ...approvedMembers.filter((item) => item.sourceId !== member.id)]
        : approvedMembers.filter((item) => item.sourceId !== member.id)
      writeApprovedMembers(updatedApprovedMembers)
      setApprovedMembers(updatedApprovedMembers)
    }
    setMembers((current) => current.map((item) => item.id === id ? { ...item, status } : item))
    addTransaction(member.name, 'Pendaftaran anggota', status === 'Aktif' ? 'Pendaftaran diterima' : 'Pendaftaran ditolak', status)
  }

  function updateLoan(id: number, status: Loan['status']) {
    const loan = loans.find((item) => item.id === id)
    if (!loan) return
    if (status === 'Dikembalikan') {
      const book = books.find((item) => item.title === loan.title)
      const copy = copies.find((item) => item.bookId === book?.id && item.status === 'Dipinjam')
      const member = members.find((item) => item.name === loan.name)
      const returnRecord: ReturnRecord = {
        id: `loan-${loan.id}`,
        memberName: loan.name,
        memberId: member ? `${member.type === 'Staf' ? 'STF' : 'AG'}-${String(member.id).padStart(3, '0')}` : '—',
        className: loan.className,
        bookTitle: loan.title,
        bookCode: copy?.code ?? '—',
        quantity: loan.quantity,
        loanDate: toIsoDate(loan.date),
        dueDate: toIsoDate(loan.due),
        returnedAt: getLocalIsoDate(),
        bookCondition: copy?.condition ?? 'Baik',
      }
      const updatedRecords = [returnRecord, ...returnRecords.filter((record) => record.id !== returnRecord.id)]
      writeReturnRecords(updatedRecords)
      setReturnRecords(updatedRecords)
    }
    const updatedLoans = loans.map((item) => item.id === id ? { ...item, status } : item)
    writeLoanRecords(updatedLoans)
    setLoans(updatedLoans)
    addTransaction(loan.name, loan.title, status === 'Dipinjam' ? 'Peminjaman disetujui' : status === 'Dikembalikan' ? 'Buku dikembalikan' : 'Pengajuan ditolak', status, loan.quantity)
    if (status === 'Dipinjam') {
      setCopies((current) => {
        const copyIndex = current.findIndex((copy) => copy.bookId === books.find((book) => book.title === loan.title)?.id && copy.status === 'Tersedia')
        return copyIndex < 0 ? current : current.map((copy, index) => index === copyIndex ? { ...copy, status: 'Dipinjam' } : copy)
      })
    }
    if (status === 'Dikembalikan') {
      setCopies((current) => {
        const copyIndex = current.findIndex((copy) => copy.bookId === books.find((book) => book.title === loan.title)?.id && copy.status === 'Dipinjam')
        return copyIndex < 0 ? current : current.map((copy, index) => index === copyIndex ? { ...copy, status: 'Tersedia' } : copy)
      })
    }
  }

  const filteredMembers = useMemo(() => {
    const term = memberSearch.toLocaleLowerCase('id')
    return members.filter((member) => member.status === 'Aktif' && `${member.name} ${member.email} ${member.number}`.toLocaleLowerCase('id').includes(term))
  }, [memberSearch, members])

  if (!signedIn) {
    return (
      <AuthPage onSubmit={signIn} />
    )
  }

  return (
    <div className="librarian-shell">
      {mobileSidebar && <button className="librarian-scrim" type="button" aria-label="Tutup menu" onClick={() => setMobileSidebar(false)} />}
      <aside className={`librarian-sidebar ${mobileSidebar ? 'is-open' : ''}`}>
        <button type="button" className="librarian-brand" onClick={() => navigate('/pustakawan/dashboard')} aria-label="PustakaIn dashboard">
          <span className="librarian-brand-icon"><BookOpen size={27} /></span>
          <span><strong>Pustaka<span>In</span></strong><small>Tekan, Bicara, Temukan Buku</small></span>
        </button>
        <nav className="librarian-nav" aria-label="Menu pustakawan">
          {navigation.map((item, index) => {
            const Icon = item.icon
            const previousGroup = navigation[index - 1]?.group
            return (
              <div key={item.id}>
                {item.group !== previousGroup && <p className="nav-group-label">{item.group}</p>}
                <button type="button" className={activeMenu === item.id ? 'active' : ''} onClick={() => navigate(`/pustakawan/${item.id}`)}>
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {item.id === 'verification' && members.filter((member) => member.status === 'Menunggu').length > 0 && <i>{members.filter((member) => member.status === 'Menunggu').length}</i>}
                </button>
              </div>
            )
          })}
        </nav>
        <div className="librarian-sidebar-foot">
          <div className="librarian-account-wrap">
            {profileMenuOpen && <div className="librarian-account-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => navigate('/pustakawan/profile')}><UserRound size={17} /> Profil Saya</button>
              <button type="button" role="menuitem" onClick={requestSignOut}><LogOut size={17} /> Keluar</button>
            </div>}
            <button type="button" className={`librarian-account ${profileMenuOpen ? 'is-open' : ''}`} onClick={() => { setTopbarMenuOpen(false); setProfileMenuOpen((open) => !open) }} aria-haspopup="menu" aria-expanded={profileMenuOpen}>
              <span className="librarian-avatar">{librarianInitials}</span>
              <span><strong>{librarianName}</strong><small>Pustakawan</small></span>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="librarian-main">
        {activeMenu !== 'profile' && <header className={`librarian-topbar ${compactTopbar ? 'is-compact' : ''}`}>
          <button type="button" className="mobile-menu-button" onClick={() => setMobileSidebar(true)} aria-label="Buka menu"><Menu size={21} /></button>
          {compactTopbar && <button type="button" className="mobile-topbar-brand" onClick={() => navigate('/pustakawan/dashboard')} aria-label="PustakaIn dashboard"><span className="mobile-topbar-brand-icon"><BookOpen size={18} /></span><strong>Pustaka<span>In</span></strong></button>}
          {!compactTopbar && <>
            <label className="librarian-global-search"><Search size={18} /><input value={memberSearch} onChange={(event) => setMemberSearch(event.target.value)} placeholder="Cari anggota..." aria-label="Cari anggota" /><kbd>Ctrl K</kbd></label>
            <div className="topbar-right">
              <button type="button" className="topbar-icon-button" aria-label="Notifikasi"><Bell size={19} /><i /></button>
              <span className="topbar-divider" />
              <div className="topbar-account-wrap">
                <button type="button" className={`topbar-account-button ${topbarMenuOpen ? 'is-open' : ''}`} onClick={() => { setProfileMenuOpen(false); setTopbarMenuOpen((open) => !open) }} aria-haspopup="menu" aria-expanded={topbarMenuOpen}>
                  <span className="topbar-user-avatar">{librarianInitials}</span>
                  <span className="topbar-user-copy"><strong>{librarianName}</strong><small>Pustakawan</small></span>
                  <ChevronDown size={16} className="topbar-chevron" />
                </button>
                {topbarMenuOpen && <div className="topbar-account-menu" role="menu">
                  <button type="button" role="menuitem" onClick={() => navigate('/pustakawan/profile')}><UserRound size={16} /> Profil Saya</button>
                  <button type="button" role="menuitem" onClick={requestSignOut}><LogOut size={16} /> Keluar</button>
                </div>}
              </div>
            </div>
          </>}
        </header>}

        <div className="librarian-content">
          {apiFeedback && <p className={`librarian-api-feedback ${apiFeedback.tone}`} role={apiFeedback.tone === 'error' ? 'alert' : 'status'}>{apiFeedback.message}<button type="button" onClick={() => setApiFeedback(null)} aria-label="Tutup notifikasi"><X size={15} /></button></p>}
          {activeMenu !== 'profile' && <div className="content-heading">
            <div><span className="content-eyebrow">RUANG KERJA PUSTAKAWAN</span><h1>{menuTitles[activeMenu]}</h1><p>Kelola layanan perpustakaan dengan mudah dan efisien.</p></div>
            <span className="today-label">Rabu, 31 Desember 2026</span>
          </div>}

          {activeMenu === 'dashboard' && <Dashboard name={librarianName} books={books} members={members} loans={loans} transactions={transactions} navigate={navigate} />}
          {activeMenu === 'books' && <BooksPage books={books} onAdd={() => setBookDialog(null)} onEdit={setBookDialog} onPreview={setPreviewBook} onDelete={(book) => setDeleteTarget({ kind: 'book', id: book.id, name: book.title })} />}
          {activeMenu === 'copies' && <CopiesPage copies={copies} books={books} setCopies={setCopies} onDelete={(copy) => setDeleteTarget({ kind: 'copy', id: copy.id, name: copy.code })} />}
          {activeMenu === 'categories' && <CategoriesPage entries={categories} books={books} onSave={(entry) => saveCatalogEntry('categories', entry)} onDelete={(entry) => setDeleteTarget({ kind: 'categories', id: entry.id, name: entry.name })} />}
          {activeMenu === 'genres' && <CatalogPage kind="genres" entries={genres} books={books} onSave={saveCatalogEntry} onDelete={(kind, entry) => setDeleteTarget({ kind, id: entry.id, name: entry.name })} />}
          {activeMenu === 'shelves' && <CatalogPage kind="shelves" entries={shelves} books={books} onSave={saveCatalogEntry} onDelete={(kind, entry) => setDeleteTarget({ kind, id: entry.id, name: entry.name })} />}
          {activeMenu === 'members' && <MembersPage members={filteredMembers} search={memberSearch} onSearch={setMemberSearch} onAdd={(member) => setMembers((current) => [...current, { ...member, id: Date.now(), status: 'Menunggu' }])} onDelete={(member) => setDeleteTarget({ kind: 'member', id: member.id, name: member.name })} />}
          {activeMenu === 'verification' && <VerificationPage members={members} onStatus={updateMember} onDelete={(member) => setDeleteTarget({ kind: 'member', id: member.id, name: member.name })} />}
          {activeMenu === 'requests' && <RequestsPage loans={loans.filter((loan) => loan.status === 'Menunggu')} onStatus={updateLoan} />}
          {activeMenu === 'active' && <ActiveLoansPage loans={loans.filter((loan) => loan.status === 'Dipinjam')} onReturn={(id) => updateLoan(id, 'Dikembalikan')} />}
          {activeMenu === 'returns' && <ReturnsPage returnRecords={returnRecords} />}
          {activeMenu === 'history' && <HistoryPage transactions={transactions} />}
          {activeMenu === 'reports' && <ReportsPage books={books} copies={copies} members={members} loans={loans} transactions={transactions} />}
          {activeMenu === 'searches' && <SearchStatsPage searches={searches} query={searchFilter} setQuery={setSearchFilter} />}
          {activeMenu === 'profile' && <PustakawanProfilePage />}
        </div>
      </main>
      {bookDialog !== undefined && <BookDialog book={bookDialog} categories={categories} genres={genres} shelves={shelves} onClose={() => setBookDialog(undefined)} onSave={(book) => {
        setBooks((current) => book.id ? current.map((item) => item.id === book.id ? book : item) : [...current, { ...book, id: Date.now() }])
        setBookDialog(undefined)
      }} />}
      {previewBook && <BookPreviewDialog book={previewBook} onClose={() => setPreviewBook(null)} />}
      {deleteTarget && <DeleteConfirmDialog target={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} />}
      {logoutConfirmOpen && <LogoutConfirmDialog onClose={() => setLogoutConfirmOpen(false)} onConfirm={signOut} />}
    </div>
  )
}

function BrandMark() {
  return <span className="auth-brand"><span className="auth-brand-icon"><BookOpen size={29} /></span><span className="auth-brand-copy"><strong>Pustaka<span>In</span></strong><small>Tekan, Bicara, Temukan Buku</small></span></span>
}

function AuthPage({ onSubmit }: { onSubmit: (email: string, password: string, isRegister: boolean) => Promise<string | null> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.includes('@') || password.length < 6) {
      setError('Masukkan email yang valid dan kata sandi minimal 6 karakter.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const submitError = await onSubmit(email.trim().toLocaleLowerCase('id'), password, false)
      setError(submitError ?? '')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Login gagal. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <main className="auth-screen">
      <section className="auth-visual">
        <BrandMark />
        <div className="auth-visual-copy"><span>AKSES PUSTAKAIN</span><h1>Semua layanan,<br />satu akun.</h1><p>Masuk sebagai anggota, pustakawan, atau pimpinan untuk melanjutkan ke layanan sesuai peran Anda.</p></div>
        <div className="auth-illustration">
          <span className="auth-bookshelf" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
          <span className="auth-plant" aria-hidden="true"><i /><i /><i /><b /></span>
          <span className="auth-book-book back-book" />
          <span className="auth-book-book front-book" />
          <span className="auth-open-book"><BookOpen size={132} /></span>
          <span className="auth-magnifier"><Search size={54} /></span>
          <span className="auth-sparkle sparkle-one">✦</span><span className="auth-sparkle sparkle-two">✦</span>
        </div>
        <div className="auth-visual-footer"><span>© 2026 PustakaIn</span><span>Perpustakaan sekolah yang lebih dekat</span></div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><BrandMark /></div>
        <div className="auth-card">
          <span className="auth-card-emblem"><BookOpen size={30} /></span>
          <div className="auth-form-wrap">
          <h2>Selamat datang kembali!</h2>
          <p className="auth-intro">Masuk untuk membuka layanan sesuai peran akun Anda.</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-input-label">Email<span className="auth-input-wrap"><Mail size={18} /><input required value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="nama@sekolah.sch.id" autoComplete="username" /></span></label>
            <div className="password-field"><label htmlFor="auth-password">Kata sandi</label><span className="password-input-wrap"><LockKeyhole size={17} /><input required id="auth-password" value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} placeholder="Masukkan kata sandi" autoComplete="current-password" /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></div>
            <button type="button" className="auth-forgot" onClick={() => setError('Hubungi administrator perpustakaan untuk mengatur ulang kata sandi.')}>Lupa kata sandi?</button>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Memeriksa akun...' : 'Masuk ke PustakaIn'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-demo-note">Gunakan akun yang telah dibuat untuk Anda.</p>
          <p className="auth-security"><ShieldCheck size={14} /> Peran akun diverifikasi oleh server.</p>
          </div>
        </div>
      </section>
    </main>
  )
}

function Dashboard({ name, books, members, loans, transactions, navigate }: {
  name: string
  books: Book[]
  members: Member[]
  loans: Loan[]
  transactions: Transaction[]
  navigate: (path: string) => void
}) {
  const pendingMembers = members.filter((member) => member.status === 'Menunggu').length
  const pendingLoans = loans.filter((loan) => loan.status === 'Menunggu').length
  const activeLoans = loans.filter((loan) => loan.status === 'Dipinjam').length
  const stats = [
    { title: 'Total Buku', value: books.reduce((total, book) => total + book.copies, 0).toLocaleString('id'), note: `${books.length} judul koleksi`, icon: BookOpen, tone: 'blue' },
    { title: 'Total Anggota', value: members.filter((member) => member.status === 'Aktif').length + 322, note: `${pendingMembers} menunggu verifikasi`, icon: UsersRound, tone: 'violet' },
    { title: 'Peminjaman Aktif', value: activeLoans + 76, note: `${pendingLoans} pengajuan baru`, icon: BookCopy, tone: 'teal' },
    { title: 'Pengembalian Hari Ini', value: loans.filter((loan) => loan.status === 'Dikembalikan').length + 41, note: '10% dari kemarin', icon: Undo2, tone: 'orange' },
  ]
  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div><span className="hero-eyebrow"><span /> PUSTAKAWAN PUSTAKAIN</span><h2>Selamat datang,<br /><span>{name}!</span></h2><p>Kelola perpustakaan dengan mudah<br className="hero-break" /> dan lebih efisien bersama PustakaIn.</p><button type="button" onClick={() => navigate('/pustakawan/books')}>Kelola koleksi <ArrowRight size={15} /></button></div>
      </section>
      <div className="stat-grid">{stats.map(({ title, value, note, icon: Icon, tone }) => <article className="stat-card" key={title}><span className={`stat-icon ${tone}`}><Icon size={20} /></span><div><span>{title}</span><strong>{value}</strong><small>{note}</small></div><i className={`stat-watermark ${tone}`}><Icon size={47} /></i></article>)}</div>
      <div className="dashboard-columns">
        <section className="panel activity-panel"><div className="panel-heading"><div><h2><Clock3 size={19} /> Aktivitas Terbaru</h2><p>Transaksi dan aktivitas perpustakaan hari ini</p></div><button type="button" onClick={() => navigate('/pustakawan/history')}>Lihat Semua <ArrowRight size={14} /></button></div>
          <div className="activity-list">{transactions.slice(0, 5).map((transaction) => <div className="activity-row" key={transaction.id}><span className="activity-icon"><BookOpen size={16} /></span><span><strong>{transaction.action}</strong><small>{transaction.name} · {transaction.title}</small></span><time>{transaction.date}</time></div>)}</div>
        </section>
        <div className="dashboard-side"><section className="panel pending-panel"><div className="panel-heading"><div><h2><ShieldCheck size={19} /> Perlu Tindakan</h2><p>Pengajuan yang menunggu</p></div></div><button type="button" className="pending-link" onClick={() => navigate('/pustakawan/verification')}><span><UserCheck size={16} /> Verifikasi anggota</span><b>{pendingMembers}<ChevronRight size={14} /></b></button><button type="button" className="pending-link" onClick={() => navigate('/pustakawan/requests')}><span><BookCopy size={16} /> Pengajuan peminjaman</span><b>{pendingLoans}<ChevronRight size={14} /></b></button></section>
          <section className="tips-card"><span className="tips-icon"><Tags size={20} /></span><div><strong>Tips hari ini</strong><p>Perbarui status eksemplar setelah buku dikembalikan agar informasi ketersediaan tetap akurat.</p></div></section>
        </div>
      </div>
    </div>
  )
}

function PustakawanProfilePage() {
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [profile, setProfile] = useState({
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@pustakain.id',
    phone: '',
    address: '',
  })

  return (
    <>
      <div className="profile-page-heading">
        <nav className="profile-breadcrumb" aria-label="Breadcrumb"><House size={14} /> <span>Beranda</span><ChevronRight size={12} /><strong>Profil Pustakawan</strong></nav>
        <div><div><h1>Profil Pustakawan</h1><p>Kelola informasi dan aktivitas akun Anda sebagai pustakawan.</p></div><button type="button" className="profile-mobile-back" onClick={() => navigate('/pustakawan/dashboard')}><ChevronLeft size={18} /> Kembali</button></div>
      </div>

      <section className="profile-overview-card">
        <span className="profile-avatar-wrap"><span className="profile-large-avatar">SN</span><button type="button" aria-label="Ubah foto profil"><ImagePlus size={14} /></button></span>
        <div className="profile-overview-copy"><h2>{profile.name}</h2><span className="profile-role-badge"><ShieldCheck size={12} /> Pustakawan</span><p>Bersama membangun perpustakaan digital yang lebih baik <SparklesIcon /></p></div>
        <div className="profile-stat-list">
          <article><span className="profile-stat-icon blue"><BookOpen size={20} /></span><strong>12.480</strong><small>Total Buku</small></article>
          <article><span className="profile-stat-icon indigo"><UsersRound size={20} /></span><strong>876</strong><small>Anggota Aktif</small></article>
          <article><span className="profile-stat-icon amber"><CalendarDays size={20} /></span><strong>342</strong><small>Peminjaman Bulan Ini</small></article>
        </div>
        <span className="profile-book-art" aria-hidden="true"><span /><i /></span>
      </section>

      <div className="profile-content-grid">
        <section className="profile-info-card">
          <h3><UserRound size={19} /> Informasi Pribadi</h3>
          <dl>
            <div><dt>Nama Lengkap</dt><dd>{profile.name}</dd></div>
            <div><dt>Peran</dt><dd><span className="profile-role-badge">Pustakawan</span></dd></div>
            <div><dt>Email</dt><dd>{profile.email}</dd></div>
            <div><dt>ID Petugas</dt><dd>PUST-001</dd></div>
            <div><dt>Status Akun</dt><dd><span className="profile-status"><i /> Aktif</span></dd></div>
          </dl>
          <button type="button" className="profile-change-button" onClick={() => setEditOpen(true)}><Pencil size={15} /> Ubah Informasi</button>
        </section>

        <section className="profile-activity-card">
          <div className="profile-activity-heading"><h3><Activity size={19} /> Aktivitas Terbaru</h3><button type="button">Lihat Semua <ArrowRight size={14} /></button></div>
          <div className="profile-activity-list">
            <article><span className="profile-activity-icon blue"><BookOpen size={16} /></span><div><strong>Peminjaman Buku</strong><small>oleh Anggota: Andi Pratama</small></div><time>31 Des 2026 - 14.20</time></article>
            <article><span className="profile-activity-icon green"><CheckCircle2 size={16} /></span><div><strong>Verifikasi Anggota</strong><small>oleh Siti Nurhaliza</small></div><time>31 Des 2026 - 13.45</time></article>
            <article><span className="profile-activity-icon blue"><BookOpen size={16} /></span><div><strong>Pengembalian Buku</strong><small>oleh Anggota: Bunga Lestari</small></div><time>30 Des 2026 - 16.10</time></article>
          </div>
        </section>
      </div>

      <section className="profile-tips-card"><span><Info size={20} /></span><div><strong>Selamat bekerja, {profile.name.split(' ')[0]}!</strong><p>Terus berkontribusi dalam meningkatkan layanan perpustakaan.</p></div><span className="profile-tips-art" aria-hidden="true"><BookOpen size={64} /></span></section>
      {editOpen && <EditProfileDialog profile={profile} onClose={() => setEditOpen(false)} onSave={(nextProfile) => { setProfile(nextProfile); setEditOpen(false) }} />}
    </>
  )
}

function SparklesIcon() {
  return <span className="profile-sparkles" aria-hidden="true">+</span>
}

function EditProfileDialog({ profile, onClose, onSave }: {
  profile: { name: string; email: string; phone: string; address: string }
  onClose: () => void
  onSave: (profile: { name: string; email: string; phone: string; address: string }) => void
}) {
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [phone, setPhone] = useState(profile.phone)
  const [address, setAddress] = useState(profile.address)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  return (
    <div className="dialog-backdrop profile-edit-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }} onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}>
      <section className="profile-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
        <div className="profile-edit-header"><h2 id="edit-profile-title">Edit Profil</h2><span>Pustakawan</span></div>
        <div className="profile-edit-avatar">
          <span>SN</span>
          <button type="button"><ImagePlus size={14} /> Ubah Foto Profil</button>
        </div>
        <form onSubmit={(event) => {
          event.preventDefault()
          if (newPassword && newPassword !== confirmPassword) return
          onSave({ name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() })
        }}>
          <fieldset>
            <legend>Informasi Pribadi</legend>
            <label>Nama Lengkap<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label>Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Nomor Telepon<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Masukkan nomor telepon" /></label>
            <label>Alamat<textarea value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Masukkan alamat lengkap" rows={3} /></label>
          </fieldset>
          <fieldset>
            <legend>Informasi Pekerjaan</legend>
            <div className="profile-edit-work-grid"><label>ID Petugas<input value="PUST-001" readOnly /></label><label>Peran<input value="Pustakawan" readOnly /></label></div>
          </fieldset>
          <fieldset>
            <legend>Ubah Kata Sandi</legend>
            <label>Kata Sandi Lama<input type="password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} placeholder="Masukkan kata sandi lama" /></label>
            <label>Kata Sandi Baru<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Masukkan kata sandi baru" /></label>
            <label>Konfirmasi Kata Sandi<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Ulangi kata sandi baru" /></label>
          </fieldset>
          <div className="profile-edit-actions"><button type="button" className="profile-edit-cancel" onClick={onClose}>Batal</button><button type="submit" className="profile-edit-submit">Simpan Perubahan</button></div>
        </form>
      </section>
    </div>
  )
}

function PageToolbar({ count, action, actionLabel = 'Tambah data', search, onSearch }: { count: number; action?: () => void; actionLabel?: string; search?: string; onSearch?: (value: string) => void }) {
  return <div className="page-toolbar"><span className="table-count">{count} data ditemukan</span><div className="toolbar-actions">{onSearch && <label className="table-search"><Search size={16} /><input value={search ?? ''} onChange={(event) => onSearch(event.target.value)} placeholder="Cari data..." /></label>}{action && <button type="button" className="primary-action" onClick={action}><Plus size={16} /> {actionLabel}</button>}</div></div>
}

function BooksPage({ books, onAdd, onEdit, onPreview, onDelete }: { books: Book[]; onAdd: () => void; onEdit: (book: Book) => void; onPreview: (book: Book) => void; onDelete: (book: Book) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua Kategori')
  const [page, setPage] = useState(1)
  const pageSize = 5
  const categories = Array.from(new Set(books.map((book) => book.category)))
  const categoryOptions: CompactFilterOption[] = [
    { value: 'Semua Kategori', label: 'Semua Kategori', icon: BookOpen },
    ...categories.map((item) => ({ value: item, label: item, icon: getCategoryIcon(item) })),
  ]
  const filteredBooks = books.filter((book) => {
    const matchesQuery = `${book.title} ${book.author} ${book.category}`.toLocaleLowerCase('id').includes(query.toLocaleLowerCase('id'))
    return matchesQuery && (category === 'Semua Kategori' || book.category === category)
  })
  const pageCount = Math.max(1, Math.ceil(filteredBooks.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleBooks = filteredBooks.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const firstItem = filteredBooks.length ? (currentPage - 1) * pageSize + 1 : 0
  const lastItem = Math.min(currentPage * pageSize, filteredBooks.length)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)
  const bookStats = [
    { title: 'Total Judul Buku', value: books.length, icon: BookOpen, tone: 'blue' },
    { title: 'Total Eksemplar', value: books.reduce((total, book) => total + book.copies, 0), icon: Layers3, tone: 'purple' },
    { title: 'Kategori Terpakai', value: categories.length, icon: Tags, tone: 'green' },
  ]

  return (
    <div className="category-management-page">
      <div className="category-stats-grid books-overview-stats">
        {bookStats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`category-stat-card ${tone}`}><span className={`category-stat-icon ${tone}`}><Icon size={22} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
      </div>
      <section className="panel books-panel">
        <div className="books-toolbar">
          <label className="books-search"><Search size={18} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Cari judul buku, penulis, atau kategori..." aria-label="Cari judul buku, penulis, atau kategori" /></label>
          <CompactFilterDropdown id="book-category-filter-menu" ariaLabel="Filter kategori buku" value={category} options={categoryOptions} triggerIcon={Filter} onChange={(value) => { setCategory(value); setPage(1) }} />
          <button type="button" className="primary-action books-add-button" onClick={onAdd}><Plus size={17} /> Tambah Data</button>
        </div>
        <div className="books-table-scroll">
          <table className="books-table mobile-card-table">
            <thead><tr><th>No</th><th>Informasi Buku</th><th>Kategori</th><th>Tahun</th><th>Lokasi Rak</th><th>Eksemplar</th><th>Aksi</th></tr></thead>
            <tbody>{visibleBooks.map((book, index) => (
              <tr key={book.id}>
                <td className="book-row-number" data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
                <td data-label="Informasi Buku"><span className="book-table-info"><i className={`book-table-cover ${book.category.toLocaleLowerCase('id').replaceAll(' ', '-')}`}><BookOpen size={18} /></i><span><strong>{book.title}</strong><small>{book.author}</small></span></span></td>
                <td data-label="Kategori"><span className={`book-category-tag ${book.category.toLocaleLowerCase('id').replaceAll(' ', '-')}`}>{book.category}</span></td>
                <td data-label="Tahun">{book.year}</td>
                <td data-label="Lokasi Rak">Rak {book.shelf}</td>
                <td data-label="Eksemplar">{book.copies} buku</td>
                <td data-label="Aksi"><span className="book-row-actions"><button type="button" onClick={() => onPreview(book)} aria-label={`Preview ${book.title}`}><Eye size={17} /></button><button type="button" onClick={() => onEdit(book)} aria-label={`Edit ${book.title}`}><Pencil size={17} /></button><button type="button" onClick={() => onDelete(book)} aria-label={`Hapus ${book.title}`}><Trash2 size={17} /></button></span></td>
              </tr>
            ))}</tbody>
          </table>
          {filteredBooks.length === 0 && <EmptyState title="Buku tidak ditemukan" message="Ubah kata pencarian atau pilih kategori lain." />}
        </div>
        <footer className="books-pagination">
          <span>Menampilkan {firstItem}–{lastItem} dari {filteredBooks.length} data</span>
          <nav aria-label="Halaman daftar buku">
            <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
            {pageNumbers.map((number, index) => <span className="pagination-item" key={number}>{pageCount > 5 && index > 0 && number - pageNumbers[index - 1] > 1 && <i>…</i>}<button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
            <button type="button" aria-label="Halaman berikutnya" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
          </nav>
        </footer>
      </section>
    </div>
  )
}

function getCategoryIcon(category: string): LucideIcon {
  return category === 'Semua Kategori' || category === 'Novel'
    ? BookOpen
    : category === 'Biografi'
      ? FileText
      : category === 'Nonfiksi'
        ? GraduationCap
        : category === 'Agama'
          ? Landmark
          : category === 'Sejarah'
            ? Hourglass
      : category === 'Teknologi'
        ? Settings
        : category === 'Fiksi' || category === 'Pendidikan'
          ? BookOpen
          : Tags
}

function CategoriesPage({ entries, books, onSave, onDelete }: {
  entries: CatalogEntry[]
  books: Book[]
  onSave: (entry: CatalogEntry) => void
  onDelete: (entry: CatalogEntry) => void
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<CatalogEntry | null | undefined>(undefined)
  const pageSize = 5
  const normalizedQuery = query.toLocaleLowerCase('id')
  const filtered = entries.filter((entry) => `${entry.name} ${entry.description ?? ''}`.toLocaleLowerCase('id').includes(normalizedQuery))
  const activeCount = entries.filter((entry) => entry.active !== false).length
  const usedCount = entries.filter((entry) => books.some((book) => book.category === entry.name)).length
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)

  const stats = [
    { title: 'Total Kategori', value: entries.length, icon: BookOpen, tone: 'blue' },
    { title: 'Kategori Aktif', value: activeCount, icon: Bookmark, tone: 'purple' },
    { title: 'Kategori Digunakan', value: usedCount, icon: CheckCircle2, tone: 'green' },
  ]

  return (
    <>
      <section className="category-management-page">
        <div className="category-stats-grid">
          {stats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`category-stat-card ${tone}`}><span className={`category-stat-icon ${tone}`}><Icon size={22} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
        </div>
        <section className="panel category-management-panel">
          <div className="category-management-toolbar category-list-toolbar">
            <label className="category-management-search"><Search size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Cari nama kategori..." aria-label="Cari nama kategori" /></label>
            <button type="button" className="category-reset-button" onClick={() => { setQuery(''); setPage(1) }}><RefreshCw size={17} /> Reset</button>
            <button type="button" className="primary-action category-add-button" onClick={() => setDialog(null)}><Plus size={18} /> Tambah Kategori</button>
          </div>
          <div className="table-scroll category-management-table-scroll">
            <table className="category-management-table mobile-card-table">
              <thead><tr><th>No</th><th colSpan={2}>Nama Kategori</th><th>Deskripsi</th><th>Jumlah Buku</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>{visible.map((entry, index) => {
                const Icon = getCategoryIcon(entry.name)
                const tone = getCategoryTone(entry.name)
                const count = books.filter((book) => book.category === entry.name).length
                const isActive = entry.active !== false
                return (
                  <tr key={entry.id}>
                    <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
                    <td data-label=""><span className={`category-row-icon ${tone}`}><Icon size={18} /></span></td>
                    <td data-label="Nama Kategori"><strong className="category-row-name">{entry.name}</strong></td>
                    <td className="category-row-description" data-label="Deskripsi">{entry.description || '—'}</td>
                    <td className="category-book-total" data-label="Jumlah Buku">{count}</td>
                    <td data-label="Status"><span className={`category-status-pill ${isActive ? 'active' : 'inactive'}`}><i />{isActive ? 'Aktif' : 'Nonaktif'}</span></td>
                    <td data-label="Aksi"><span className="catalog-row-actions"><button type="button" className="book-row-action edit" onClick={() => setDialog(entry)} aria-label={`Edit kategori ${entry.name}`}><Pencil size={15} /></button><button type="button" className="book-row-action delete" onClick={() => onDelete(entry)} aria-label={`Hapus kategori ${entry.name}`}><Trash2 size={15} /></button></span></td>
                  </tr>
                )
              })}</tbody>
            </table>
            {filtered.length === 0 && <EmptyState title="Kategori tidak ditemukan" message={query ? 'Coba ubah kata pencarian.' : 'Tambahkan kategori untuk mulai mengelola koleksi.'} />}
          </div>
          <footer className="books-pagination category-management-pagination">
            <span>Menampilkan {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length} data</span>
            <nav aria-label="Halaman daftar kategori">
              <button type="button" aria-label="Halaman kategori sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
              {pageNumbers.map((number) => <span className="pagination-item" key={number}><button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
              <button type="button" aria-label="Halaman kategori berikutnya" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
            </nav>
          </footer>
        </section>
      </section>
      {dialog !== undefined && <CategoryDialog entry={dialog} onClose={() => setDialog(undefined)} onSave={(entry) => { onSave(entry); setDialog(undefined) }} />}
    </>
  )
}

function getCategoryTone(category: string) {
  if (category === 'Fiksi' || category === 'Novel') return 'purple'
  if (category === 'Nonfiksi' || category === 'Teknologi') return 'blue'
  if (category === 'Pendidikan') return 'green'
  if (category === 'Agama') return 'orange'
  if (category === 'Sejarah') return 'pink'
  return 'blue'
}

function CategoryDialog({ entry, onClose, onSave }: {
  entry: CatalogEntry | null
  onClose: () => void
  onSave: (entry: CatalogEntry) => void
}) {
  const [name, setName] = useState(entry?.name ?? '')
  const [description, setDescription] = useState(entry?.description ?? '')
  const [active, setActive] = useState(entry?.active !== false)
  const [error, setError] = useState('')

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.')
      return
    }
    onSave({ id: entry?.id ?? 0, name: name.trim(), description: description.trim(), active })
  }

  return (
    <div className="dialog-backdrop category-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="category-dialog" role="dialog" aria-modal="true" aria-labelledby="category-dialog-title">
        <header className="category-dialog-header">
          <span className="category-dialog-heading-icon"><LayoutDashboard size={26} /></span>
          <div><h2 id="category-dialog-title">{entry ? 'Edit Kategori Buku' : 'Tambah Kategori Buku'}</h2><p>Kelompokkan buku berdasarkan jenis atau bidangnya.</p></div>
          <button type="button" onClick={onClose} aria-label="Tutup dialog"><X size={22} /></button>
        </header>
        <form className="category-dialog-form" onSubmit={submit}>
          <aside className="category-dialog-aside">
            <div className="category-books-illustration" aria-hidden="true">
              <span className="category-art-sparkle">✦</span>
              <span className="category-art-leaf leaf-one" />
              <span className="category-art-leaf leaf-two" />
              <span className="category-art-stack"><i /><i /><i /></span>
              <span className="category-art-book"><BookOpen size={54} /></span>
            </div>
            <div className="category-dialog-info"><span><Info size={18} /></span><div><strong>Informasi</strong><p>Kategori membantu Anda mengelompokkan koleksi buku agar lebih terorganisir.</p></div></div>
          </aside>
          <div className="category-dialog-fields">
            <label><span>Nama Kategori <b>*</b></span><span className="category-dialog-input"><Bookmark size={19} /><input required value={name} onChange={(event) => { setName(event.target.value); setError('') }} placeholder="Masukkan nama kategori..." /></span></label>
            <label><span>Deskripsi Kategori</span><span className="category-dialog-input category-description-input"><FileText size={19} /><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Jelaskan deskripsi kategori (opsional)..." /></span></label>
            <div className="category-active-control">
              <span>Status</span>
              <div><button type="button" role="switch" aria-label="Status kategori" aria-checked={active} className={`category-toggle ${active ? 'active' : ''}`} onClick={() => setActive((current) => !current)}><i /></button><strong>{active ? 'Aktif' : 'Nonaktif'}</strong></div>
              <small>Kategori ini {active ? 'dapat' : 'tidak dapat'} digunakan untuk menambahkan buku.</small>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="category-dialog-actions"><button type="button" className="secondary-action" onClick={onClose}><X size={17} /> Batal</button><button type="submit" className="primary-action"><Save size={17} /> Simpan Kategori</button></div>
          </div>
        </form>
      </section>
    </div>
  )
}

function CompactFilterDropdown({ id, ariaLabel, value, options, triggerIcon: TriggerIcon, className = '', onChange }: {
  id: string
  ariaLabel: string
  value: string
  options: CompactFilterOption[]
  triggerIcon: LucideIcon
  className?: string
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value) ?? options[0]

  return (
    <div className={`books-filter custom-books-filter ${className} ${open ? 'is-open' : ''}`} onBlur={(event) => {
      const nextTarget = event.relatedTarget
      if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setOpen(false)
    }} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
      <button type="button" className="books-filter-trigger" aria-label={`${ariaLabel}, saat ini ${selected.label}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={() => setOpen((current) => !current)}>
          <TriggerIcon size={20} /><span>{selected.label}</span><ChevronDown size={17} className={open ? 'is-rotated' : ''} />
      </button>
      {open && <div className="books-filter-menu" id={id} role="listbox" aria-label={`Pilih ${ariaLabel.toLocaleLowerCase('id')}`}>
          {options.map((option) => {
            const Icon = option.icon
            return <button type="button" role="option" aria-selected={value === option.value} className={value === option.value ? 'selected' : ''} key={option.value} onClick={() => { onChange(option.value); setOpen(false) }}><Icon size={20} aria-hidden="true" /><span>{option.label}</span></button>
          })}
      </div>}
    </div>
  )
}

function BookPreviewDialog({ book, onClose }: { book: Book; onClose: () => void }) {
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="book-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="book-preview-title">
        <button type="button" className="preview-close" onClick={onClose} aria-label="Tutup preview"><X size={19} /></button>
        <div className={`preview-cover ${book.category.toLocaleLowerCase('id').replaceAll(' ', '-')}`}><BookOpen size={42} /></div>
        <span className="book-category-tag">{book.category}</span>
        <h2 id="book-preview-title">{book.title}</h2>
        <p className="preview-author">oleh {book.author}</p>
        <div className="preview-metadata">
          <div><span>Tahun terbit</span><strong>{book.year}</strong></div>
          <div><span>Lokasi rak</span><strong>Rak {book.shelf}</strong></div>
          <div><span>Jumlah eksemplar</span><strong>{book.copies} buku</strong></div>
        </div>
      </section>
    </div>
  )
}

function LogoutConfirmDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
      onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}
    >
      <section className="delete-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="logout-confirm-title" aria-describedby="logout-confirm-description">
        <span className="delete-confirm-icon"><AlertTriangle size={23} /></span>
        <h2 id="logout-confirm-title">Konfirmasi Keluar</h2>
        <p id="logout-confirm-description">Apakah Anda yakin ingin keluar dari halaman pustakawan?</p>
        <div className="delete-confirm-actions">
          <button type="button" className="secondary-action" onClick={onClose}>Batal</button>
          <button type="button" className="delete-confirm-submit" onClick={onConfirm}><LogOut size={15} /> Ya, Keluar</button>
        </div>
      </section>
    </div>
  )
}

function DeleteConfirmDialog({ target, onClose, onConfirm }: { target: DeleteTarget; onClose: () => void; onConfirm: () => void }) {
  const noun = target.kind === 'book'
    ? 'buku'
    : target.kind === 'member'
      ? 'anggota'
    : target.kind === 'categories'
      ? 'kategori'
      : target.kind === 'authors'
        ? 'penulis'
        : target.kind === 'genres'
          ? 'genre'
          : target.kind === 'shelves'
            ? 'rak'
            : 'eksemplar'

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="delete-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-confirm-title" aria-describedby="delete-confirm-description">
        <span className="delete-confirm-icon"><Trash2 size={23} /></span>
        <h2 id="delete-confirm-title">Konfirmasi Hapus</h2>
        <p id="delete-confirm-description">Apakah Anda yakin ingin menghapus {noun} <strong>“{target.name}”</strong>? Tindakan ini tidak dapat dibatalkan.</p>
        <div className="delete-confirm-actions">
          <button type="button" className="secondary-action" onClick={onClose}>Batal</button>
          <button type="button" className="delete-confirm-submit" onClick={onConfirm}><Trash2 size={15} /> Ya, Hapus</button>
        </div>
      </section>
    </div>
  )
}

function BookDialog({ book, categories, genres, shelves, onClose, onSave }: {
  book: Book | null
  categories: CatalogEntry[]
  genres: CatalogEntry[]
  shelves: CatalogEntry[]
  onClose: () => void
  onSave: (book: Book) => void
}) {
  const defaultCategory = categories.find((item) => item.name === 'Novel' && item.active !== false)?.name
    ?? categories.find((item) => item.active !== false)?.name
    ?? ''
  const availableCategories = categories.filter((item) => item.active !== false)
  const [title, setTitle] = useState(book?.title ?? '')
  const [author, setAuthor] = useState(book?.author ?? '')
  const [category, setCategory] = useState(book?.category ?? defaultCategory)
  const [year, setYear] = useState(String(book?.year ?? 2026))
  const [shelf, setShelf] = useState(book?.shelf ?? '')
  const [copies, setCopies] = useState(String(book?.copies ?? 1))
  const [genre, setGenre] = useState(book?.genre ?? '')
  const [publisher, setPublisher] = useState(book?.publisher ?? '')
  const [description, setDescription] = useState(book?.description ?? '')
  const [language, setLanguage] = useState(book?.language ?? 'Bahasa Indonesia')
  const [cover, setCover] = useState(book?.cover ?? '')
  const [error, setError] = useState('')
  function chooseCover(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Sampul harus berupa file gambar.')
      event.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 2 MB.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCover(reader.result)
        setError('')
      }
    }
    reader.onerror = () => setError('Gambar sampul tidak dapat dibaca. Coba pilih file lain.')
    reader.readAsDataURL(file)
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !author.trim() || !shelf.trim() || !year || !copies || Number(copies) < 1) {
      setError('Lengkapi semua informasi wajib dan pastikan jumlah eksemplar minimal 1.')
      return
    }
    onSave({
      id: book?.id ?? 0,
      title: title.trim(),
      author: author.trim(),
      category,
      year: Number(year),
      shelf: shelf.trim(),
      copies: Number(copies),
      genre: genre.trim(),
      publisher: publisher.trim(),
      description: description.trim(),
      language,
      cover,
    })
  }
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="data-dialog book-data-dialog" role="dialog" aria-modal="true" aria-labelledby="book-dialog-title">
        <div className="book-dialog-heading">
          <span className="book-dialog-icon"><BookOpen size={25} /></span>
          <div><h2 id="book-dialog-title">{book ? 'Edit Data Buku' : 'Tambah Data Buku'}</h2><p>{book ? 'Perbarui informasi buku di bawah ini.' : 'Lengkapi informasi buku di bawah ini.'}</p></div>
          <button type="button" onClick={onClose} aria-label="Tutup dialog"><X size={21} /></button>
        </div>
        <form onSubmit={submit} className="book-dialog-form">
          <div className="book-form-layout">
            <label className="book-cover-field">
              <span>Sampul Buku</span>
              <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={chooseCover} aria-label="Unggah sampul buku" />
              <span className={`book-cover-dropzone ${cover ? 'has-cover' : ''}`}>
                {cover ? <img src={cover} alt="Pratinjau sampul buku" /> : <><ImagePlus size={48} /><strong>Klik untuk upload gambar</strong><small>atau drag &amp; drop</small><small>(PNG, JPG, JPEG · Maks 2MB)</small></>}
              </span>
            </label>
            <div className="book-form-fields">
              <label><span>Judul Buku <b>*</b></span><input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Masukkan judul buku" /></label>
              <label><span>Penulis <b>*</b></span><input required type="text" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Masukkan nama penulis" /></label>
              <label><span>Kategori <b>*</b></span><span className="book-select-wrap"><LayoutDashboard size={17} /><select required value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Pilih kategori buku</option>{category && !availableCategories.some((item) => item.name === category) && <option value={category}>{category}</option>}{availableCategories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></span></label>
              <label>Genre<span className="book-select-wrap"><Music2 size={17} /><select value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">Pilih genre (opsional)</option>{genre && !genres.some((item) => item.name === genre) && <option value={genre}>{genre}</option>}{genres.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></span></label>
              <label><span>Tahun Terbit <b>*</b></span><span className="book-input-icon"><CalendarDays size={17} /><input required type="number" min="1" max="9999" value={year} onChange={(event) => setYear(event.target.value)} placeholder="Contoh: 2024" /></span></label>
              <label>Penerbit<span className="book-input-icon"><Landmark size={17} /><input value={publisher} onChange={(event) => setPublisher(event.target.value)} placeholder="Masukkan nama penerbit" /></span></label>
              <label className="book-description-field">Deskripsi<span className="book-input-icon"><FileText size={17} /><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Tulis deskripsi buku..." rows={2} /></span></label>
            </div>
          </div>
          <div className="book-form-footer-grid">
            <label><span>Lokasi Rak <b>*</b></span><span className="book-select-wrap"><MapPin size={17} /><select required value={shelf} onChange={(event) => setShelf(event.target.value)}><option value="">Pilih lokasi rak</option>{shelf && !shelves.some((item) => item.code === shelf) && <option value={shelf}>Rak {shelf}</option>}{shelves.map((item) => <option key={item.id} value={item.code}>{item.code} · {item.name}</option>)}</select></span></label>
            <label><span>Jumlah Eksemplar <b>*</b></span><span className="book-input-icon"><Layers3 size={17} /><input required type="number" min="1" value={copies} onChange={(event) => setCopies(event.target.value)} placeholder="Masukkan jumlah" /></span></label>
            <label>Bahasa<span className="book-select-wrap"><Globe2 size={17} /><select value={language} onChange={(event) => setLanguage(event.target.value)}><option>Bahasa Indonesia</option><option>Inggris</option><option>Arab</option><option>Lainnya</option></select></span></label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="book-form-note"><Info size={19} /><div><strong>Informasi Penting</strong><span>Pastikan data yang Anda masukkan sudah benar agar mudah ditemukan oleh anggota.</span></div></div>
          <div className="dialog-actions book-dialog-actions"><button type="button" className="secondary-action" onClick={onClose}><X size={16} /> Batal</button><button type="submit" className="primary-action"><Save size={16} /> Simpan Data</button></div>
        </form>
      </section>
    </div>
  )
}

function CatalogPage({ kind, entries, books, onSave, onDelete }: {
  kind: CatalogKind
  entries: CatalogEntry[]
  books: Book[]
  onSave: (kind: CatalogKind, entry: CatalogEntry) => void
  onDelete: (kind: CatalogKind, entry: CatalogEntry) => void
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<CatalogEntry | null | undefined>(undefined)
  const pageSize = 5
  const labels: Record<CatalogKind, { title: string; add: string; singular: string; icon: LucideIcon }> = {
    categories: { title: 'Kategori Buku', add: 'Tambah Kategori', singular: 'kategori', icon: Tags },
    authors: { title: 'Data Penulis', add: 'Tambah Penulis', singular: 'penulis', icon: UserRound },
    genres: { title: 'Genre Buku', add: 'Tambah Genre', singular: 'genre', icon: Music2 },
    shelves: { title: 'Data Rak', add: 'Tambah Rak', singular: 'rak', icon: MapPin },
  }
  const config = labels[kind]
  const isShelf = kind === 'shelves'
  const normalizedQuery = query.trim().toLocaleLowerCase('id')
  const filtered = entries.filter((entry) => `${entry.name} ${entry.description ?? ''} ${entry.code ?? ''} ${entry.location ?? ''}`.toLocaleLowerCase('id').includes(normalizedQuery))
  const bookCount = (entry: CatalogEntry) => books.filter((book) => {
    if (kind === 'categories') return book.category === entry.name
    if (kind === 'authors') return book.author === entry.name
    if (kind === 'genres') return book.genre === entry.name
    return book.shelf === entry.code
  }).length
  const totalLinkedBooks = entries.reduce((total, entry) => total + bookCount(entry), 0)
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)
  const stats = isShelf ? [
    { title: 'Total Rak', value: entries.length, icon: MapPin, tone: 'blue' },
    { title: 'Total Kapasitas', value: entries.reduce((total, entry) => total + (entry.capacity ?? 0), 0), icon: Layers3, tone: 'purple' },
    { title: 'Buku Tersimpan', value: totalLinkedBooks, icon: BookOpen, tone: 'green' },
  ] : [
    { title: 'Total Genre', value: entries.length, icon: Music2, tone: 'blue' },
    { title: 'Genre Digunakan', value: entries.filter((entry) => bookCount(entry) > 0).length, icon: CheckCircle2, tone: 'purple' },
    { title: 'Buku Terhubung', value: totalLinkedBooks, icon: BookOpen, tone: 'green' },
  ]

  return (
    <>
      <section className="category-management-page">
        <div className="category-stats-grid">
          {stats.map(({ title, value, icon: StatIcon, tone }) => <article key={title} className={`category-stat-card ${tone}`}><span className={`category-stat-icon ${tone}`}><StatIcon size={22} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
        </div>
        <section className="panel category-management-panel">
          <div className={`category-management-toolbar ${kind === 'genres' ? 'genre-list-toolbar' : kind === 'shelves' ? 'shelf-list-toolbar' : ''}`}>
            <label className="category-management-search"><Search size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder={`Cari ${isShelf ? 'kode atau nama rak' : 'nama genre'}...`} aria-label={`Cari ${isShelf ? 'kode atau nama rak' : 'nama genre'}`} /></label>
            <button type="button" className="category-reset-button" onClick={() => { setQuery(''); setPage(1) }}><RefreshCw size={17} /> Reset</button>
            <button type="button" className="primary-action category-add-button" onClick={() => setDialog(null)}><Plus size={18} /> {config.add}</button>
          </div>
          <div className="table-scroll category-management-table-scroll">
            <table className={`category-management-table mobile-card-table ${isShelf ? 'catalog-shelf-table' : ''}`}>
              {isShelf ? (
                <thead><tr><th>No</th><th>Kode Rak</th><th>Nama Rak</th><th>Lokasi</th><th>Kapasitas</th><th>Jumlah Buku</th><th>Aksi</th></tr></thead>
              ) : kind === 'authors' ? (
                <thead><tr><th>Nama penulis</th><th>Negara</th><th>Jumlah buku</th><th>Aksi</th></tr></thead>
              ) : (
                <thead><tr><th>No</th><th colSpan={2}>Nama Genre</th><th>Deskripsi</th><th>Jumlah Buku</th><th>Aksi</th></tr></thead>
              )}
              <tbody>
                {visible.map((entry, index) => {
                  const tone = getCategoryTone(entry.name)
                  return (
                    <tr key={entry.id}>
                      {isShelf ? <>
                        <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
                        <td data-label="Kode Rak"><strong className="catalog-row-code">{entry.code}</strong></td>
                        <td data-label="Nama Rak"><span className="catalog-row-label"><span className={`category-row-icon ${tone}`}><MapPin size={18} /></span><strong className="category-row-name">{entry.name}</strong></span></td>
                        <td data-label="Lokasi">{entry.location || '—'}</td>
                        <td data-label="Kapasitas">{entry.capacity ? `${entry.capacity} buku` : '—'}</td>
                        <td className="category-book-total" data-label="Jumlah Buku">{bookCount(entry)}</td>
                      </> : kind === 'authors' ? <>
                        <td data-label="Nama Penulis"><strong>{entry.name}</strong></td>
                        <td data-label="Negara">{entry.country || '—'}</td>
                        <td className="category-book-total" data-label="Jumlah Buku">{bookCount(entry)}</td>
                      </> : <>
                        <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
                        <td data-label=""><span className={`category-row-icon ${tone}`}><Music2 size={18} /></span></td>
                        <td data-label="Nama Genre"><strong className="category-row-name">{entry.name}</strong></td>
                        <td className="category-row-description" data-label="Deskripsi">{entry.description || '—'}</td>
                        <td className="category-book-total" data-label="Jumlah Buku">{bookCount(entry)}</td>
                      </>}
                      <td data-label="Aksi"><span className="catalog-row-actions"><button type="button" className="book-row-action edit" onClick={() => setDialog(entry)} aria-label={`Edit ${config.singular} ${entry.name}`}><Pencil size={15} /></button><button type="button" className="book-row-action delete" onClick={() => onDelete(kind, entry)} aria-label={`Hapus ${config.singular} ${entry.name}`}><Trash2 size={15} /></button></span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <EmptyState title={`${config.title} tidak ditemukan`} message={query ? 'Coba ubah kata pencarian.' : `Tambahkan ${config.singular} untuk mulai mengelola koleksi.`} />}
          </div>
          <footer className="books-pagination category-management-pagination">
            <span>Menampilkan {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length} data</span>
            <nav aria-label={`Halaman daftar ${config.singular}`}>
              <button type="button" aria-label={`Halaman ${config.singular} sebelumnya`} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
              {pageNumbers.map((number) => <span className="pagination-item" key={number}><button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
              <button type="button" aria-label={`Halaman ${config.singular} berikutnya`} disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
            </nav>
          </footer>
        </section>
      </section>
      {dialog !== undefined && <CatalogDialog kind={kind} entry={dialog} onClose={() => setDialog(undefined)} onSave={(entry) => {
        onSave(kind, entry)
        if (!entry.id) {
          setQuery('')
          setPage(Math.ceil((entries.length + 1) / pageSize))
        }
        setDialog(undefined)
      }} />}
    </>
  )
}

function CatalogDialog({ kind, entry, onClose, onSave }: {
  kind: CatalogKind
  entry: CatalogEntry | null
  onClose: () => void
  onSave: (entry: CatalogEntry) => void
}) {
  const [name, setName] = useState(entry?.name ?? '')
  const [description, setDescription] = useState(entry?.description ?? '')
  const [country, setCountry] = useState(entry?.country ?? '')
  const [birthDate, setBirthDate] = useState(entry?.birthDate ?? '')
  const [photo, setPhoto] = useState(entry?.photo ?? '')
  const [code, setCode] = useState(entry?.code ?? '')
  const [location, setLocation] = useState(entry?.location ?? '')
  const [capacity, setCapacity] = useState(entry?.capacity ? String(entry.capacity) : '')
  const [error, setError] = useState('')
  const labels: Record<CatalogKind, { title: string; noun: string; icon: LucideIcon }> = {
    categories: { title: 'Kategori Buku', noun: 'kategori', icon: Tags },
    authors: { title: 'Penulis', noun: 'penulis', icon: UserRound },
    genres: { title: 'Genre Buku', noun: 'genre', icon: Music2 },
    shelves: { title: 'Rak', noun: 'rak', icon: MapPin },
  }
  const config = labels[kind]
  const Icon = config.icon

  function choosePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setError('Pilih file gambar dengan ukuran maksimal 2 MB.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result)
        setError('')
      }
    }
    reader.onerror = () => setError('Foto penulis tidak dapat dibaca. Coba pilih file lain.')
    reader.readAsDataURL(file)
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || (kind === 'shelves' && !code.trim())) {
      setError(kind === 'shelves' ? 'Nama dan kode rak wajib diisi.' : `Nama ${config.noun} wajib diisi.`)
      return
    }
    onSave({
      id: entry?.id ?? 0,
      name: name.trim(),
      description: description.trim(),
      country: country.trim(),
      birthDate,
      photo,
      code: code.trim(),
      location: location.trim(),
      capacity: capacity ? Number(capacity) : undefined,
    })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="data-dialog catalog-dialog" role="dialog" aria-modal="true" aria-labelledby="catalog-dialog-title">
        <div className="dialog-heading">
          <div className="catalog-dialog-title"><span><Icon size={20} /></span><div><h2 id="catalog-dialog-title">{entry ? 'Edit' : 'Tambah'} {config.title}</h2><p>Lengkapi informasi {config.noun} di bawah ini.</p></div></div>
          <button type="button" onClick={onClose} aria-label="Tutup dialog"><X size={19} /></button>
        </div>
        <form className="catalog-dialog-form" onSubmit={submit}>
          {kind === 'shelves' && <label><span>Kode rak <b>*</b></span><input required value={code} onChange={(event) => setCode(event.target.value)} placeholder="Contoh: A-01" /></label>}
          <label><span>{kind === 'shelves' ? 'Nama rak' : kind === 'authors' ? 'Nama penulis' : `Nama ${config.noun}`} <b>*</b></span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder={`Masukkan nama ${config.noun}`} /></label>
          {kind === 'authors' && <>
            <label>Biografi<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Tulis biografi singkat penulis..." /></label>
            <div className="catalog-dialog-grid"><label>Negara asal<input value={country} onChange={(event) => setCountry(event.target.value)} placeholder="Contoh: Indonesia" /></label><label>Tanggal lahir<input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} /></label></div>
            <label>Foto penulis<input type="file" accept="image/*" onChange={choosePhoto} />{photo && <img className="catalog-photo-preview" src={photo} alt="Pratinjau foto penulis" />}</label>
          </>}
          {kind === 'shelves' && <>
            <div className="catalog-dialog-grid"><label>Lokasi rak<input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Contoh: Lantai 1" /></label><label>Kapasitas rak<input type="number" min="0" value={capacity} onChange={(event) => setCapacity(event.target.value)} placeholder="Contoh: 50" /></label></div>
            <label>Keterangan<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Tambahkan keterangan rak..." /></label>
          </>}
          {(kind === 'categories' || kind === 'genres') && <label>Deskripsi {config.noun}<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder={`Tulis deskripsi ${config.noun}...`} /></label>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions"><button type="button" className="secondary-action" onClick={onClose}>Batal</button><button type="submit" className="primary-action"><Save size={15} /> Simpan</button></div>
        </form>
      </section>
    </div>
  )
}

function CopiesPage({ copies, books, setCopies, onDelete }: {
  copies: Copy[]
  books: Book[]
  setCopies: React.Dispatch<React.SetStateAction<Copy[]>>
  onDelete: (copy: Copy) => void
}) {
  const [query, setQuery] = useState('')
  const [bookFilter, setBookFilter] = useState('all')
  const [shelfFilter, setShelfFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [appliedFilters, setAppliedFilters] = useState({ book: 'all', shelf: 'all', status: 'all' })
  const [page, setPage] = useState(1)
  const [editingCopy, setEditingCopy] = useState<Copy | null>(null)
  const pageSize = 5
  const shelfOptions = Array.from(new Set(copies.map((copy) => books.find((book) => book.id === copy.bookId)?.shelf).filter((shelf): shelf is string => Boolean(shelf))))
  const bookFilterOptions: CompactFilterOption[] = [
    { value: 'all', label: 'Semua Buku', icon: BookOpen },
    ...books.map((book) => ({ value: String(book.id), label: book.title, icon: getCategoryIcon(book.category) })),
  ]
  const shelfFilterOptions: CompactFilterOption[] = [
    { value: 'all', label: 'Semua Rak', icon: LibraryBig },
    ...shelfOptions.map((shelf) => ({ value: shelf, label: `Rak ${shelf}`, icon: LibraryBig })),
  ]
  const statusFilterOptions: CompactFilterOption[] = [
    { value: 'all', label: 'Semua Status', icon: CircleDot },
    { value: 'Tersedia', label: 'Tersedia', icon: CheckCircle2 },
    { value: 'Dipinjam', label: 'Dipinjam', icon: BookCopy },
    { value: 'Perawatan', label: 'Perawatan', icon: Settings },
  ]
  const filteredCopies = copies.filter((copy) => {
    const book = books.find((item) => item.id === copy.bookId)
    const matchesText = `${copy.code} ${book?.title ?? 'Buku dihapus'} ${book?.shelf ?? ''}`.toLocaleLowerCase('id').includes(query.toLocaleLowerCase('id'))
    return matchesText
      && (appliedFilters.book === 'all' || String(copy.bookId) === appliedFilters.book)
      && (appliedFilters.shelf === 'all' || book?.shelf === appliedFilters.shelf)
      && (appliedFilters.status === 'all' || copy.status === appliedFilters.status)
  })
  const pageCount = Math.max(1, Math.ceil(filteredCopies.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleCopies = filteredCopies.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)

  function applyFilters() {
    setAppliedFilters({ book: bookFilter, shelf: shelfFilter, status: statusFilter })
    setPage(1)
  }

  const copyStats = [
    { title: 'Total Eksemplar', value: copies.length, icon: BookCopy, tone: 'blue' },
    { title: 'Tersedia', value: copies.filter((copy) => copy.status === 'Tersedia').length, icon: CheckCircle2, tone: 'green' },
    { title: 'Dipinjam', value: copies.filter((copy) => copy.status === 'Dipinjam').length, icon: Clock3, tone: 'purple' },
    { title: 'Rusak', value: copies.filter((copy) => copy.condition.toLocaleLowerCase('id').includes('rusak')).length, icon: AlertTriangle, tone: 'orange' },
  ]

  return (
    <>
      <div className="copies-stat-grid copies-stat-grid-top">
        {copyStats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`copies-stat-card ${tone}`}><span className={`copies-stat-icon ${tone}`}><Icon size={20} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
      </div>
      <section className="panel copies-panel">
        <div className="copies-toolbar">
          <label className="copies-search"><Search size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Cari kode eksemplar, judul buku, atau rak..." aria-label="Cari kode eksemplar, judul buku, atau rak" /></label>
          <CompactFilterDropdown id="copies-book-filter" className="copies-filter-dropdown" ariaLabel="Filter berdasarkan buku" value={bookFilter} options={bookFilterOptions} triggerIcon={BookOpen} onChange={setBookFilter} />
          <CompactFilterDropdown id="copies-shelf-filter" className="copies-filter-dropdown" ariaLabel="Filter berdasarkan rak" value={shelfFilter} options={shelfFilterOptions} triggerIcon={LibraryBig} onChange={setShelfFilter} />
          <CompactFilterDropdown id="copies-status-filter" className="copies-filter-dropdown copies-status-filter" ariaLabel="Filter berdasarkan status" value={statusFilter} options={statusFilterOptions} triggerIcon={CircleDot} onChange={setStatusFilter} />
          <button type="button" className="primary-action copies-apply-filter" onClick={applyFilters}><Filter size={17} /> Filter</button>
        </div>
        <div className="copies-table-scroll">
          <table className="copies-table mobile-card-table">
            <thead><tr><th>No</th><th>Kode Eksemplar</th><th>Judul Buku</th><th>Rak</th><th>Status</th><th>Kondisi</th><th>Aksi</th></tr></thead>
            <tbody>{visibleCopies.map((copy, index) => {
              const book = books.find((item) => item.id === copy.bookId)
              const conditionWarning = copy.condition.toLocaleLowerCase('id').includes('perawatan') || copy.condition.toLocaleLowerCase('id').includes('rusak')
              return (
                <tr key={copy.id}>
                  <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
                  <td data-label="Kode Eksemplar"><strong className="copies-code">{copy.code}</strong></td>
                  <td data-label="Judul Buku"><span className="copies-book-cell">{book?.cover ? <img src={book.cover} alt="" /> : <i><BookOpen size={17} /></i>}<strong>{book?.title ?? 'Buku dihapus'}</strong></span></td>
                  <td data-label="Rak">{book ? book.shelf : '—'}</td>
                  <td data-label="Status"><span className={`copy-status-badge ${copy.status === 'Dipinjam' ? 'borrowed' : copy.status === 'Perawatan' ? 'maintenance' : 'available'}`}><i />{copy.status}</span></td>
                  <td data-label="Kondisi"><span className={`copy-condition-badge ${conditionWarning ? 'warning' : ''}`}>{copy.condition}</span></td>
                  <td data-label="Aksi"><span className="copy-row-actions"><button type="button" className="edit" aria-label={`Edit ${copy.code}`} onClick={() => setEditingCopy(copy)}><Pencil size={16} /></button><button type="button" className="delete" aria-label={`Hapus ${copy.code}`} onClick={() => onDelete(copy)}><Trash2 size={16} /></button></span></td>
                </tr>
              )
            })}</tbody>
          </table>
          {filteredCopies.length === 0 && <EmptyState title="Eksemplar tidak ditemukan" message="Ubah kata pencarian atau filter yang dipilih." />}
        </div>
        <footer className="books-pagination copies-pagination">
          <span>Menampilkan {filteredCopies.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredCopies.length)} dari {filteredCopies.length} data</span>
          <nav aria-label="Halaman daftar eksemplar">
            <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
            {pageNumbers.map((number, index) => <span className="pagination-item" key={number}>{pageCount > 5 && index > 0 && number - pageNumbers[index - 1] > 1 && <i>…</i>}<button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
            <button type="button" aria-label="Halaman berikutnya" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
          </nav>
        </footer>
      </section>
      {editingCopy && <CopyEditDialog copy={editingCopy} books={books} onClose={() => setEditingCopy(null)} onSave={(updated) => { setCopies((current) => current.map((item) => item.id === updated.id ? updated : item)); setEditingCopy(null) }} />}
    </>
  )
}

function CopyEditDialog({ copy, books, onClose, onSave }: {
  copy: Copy
  books: Book[]
  onClose: () => void
  onSave: (copy: Copy) => void
}) {
  const [code, setCode] = useState(copy.code)
  const [bookId, setBookId] = useState(String(copy.bookId))
  const [status, setStatus] = useState<Copy['status']>(copy.status)
  const [condition, setCondition] = useState(copy.condition)

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({ ...copy, code: code.trim(), bookId: Number(bookId), status, condition })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="data-dialog copy-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="copy-edit-title">
        <div className="dialog-heading"><div><span className="content-eyebrow">MANAJEMEN KOLEKSI</span><h2 id="copy-edit-title">Edit Data Eksemplar</h2></div><button type="button" onClick={onClose} aria-label="Tutup dialog"><X size={20} /></button></div>
        <form className="dialog-form" onSubmit={submit}>
          <label>Kode eksemplar<input required value={code} onChange={(event) => setCode(event.target.value)} aria-label="Kode eksemplar" /></label>
          <label>Judul buku<select required value={bookId} onChange={(event) => setBookId(event.target.value)} aria-label="Judul buku">{books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</select></label>
          <div className="dialog-grid">
            <label>Status<select value={status} onChange={(event) => setStatus(event.target.value as Copy['status'])}><option value="Tersedia">Tersedia</option><option value="Dipinjam">Dipinjam</option><option value="Perawatan">Perawatan</option></select></label>
            <label>Kondisi<select value={condition} onChange={(event) => setCondition(event.target.value)}>{Array.from(new Set(['Baik', 'Perlu Perawatan', 'Rusak', condition])).map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div className="dialog-actions"><button type="button" className="secondary-action" onClick={onClose}>Batal</button><button type="submit" className="primary-action"><Check size={15} /> Simpan Perubahan</button></div>
        </form>
      </section>
    </div>
  )
}

function MembersPage({ members, search, onSearch, onAdd, onDelete }: {
  members: Member[]
  search: string
  onSearch: (value: string) => void
  onAdd: (member: Omit<Member, 'id' | 'status'>) => void
  onDelete: (member: Member) => void
}) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [number, setNumber] = useState('')
  const [type, setType] = useState<Member['type']>('Siswa')
  const [page, setPage] = useState(1)
  const [addedPending, setAddedPending] = useState(false)
  const pageSize = 5
  const pageCount = Math.max(1, Math.ceil(members.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = members.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)
  const stats = [
    { title: 'Anggota Aktif', value: members.length, icon: UsersRound, tone: 'blue' },
    { title: 'Siswa', value: members.filter((member) => member.type === 'Siswa').length, icon: GraduationCap, tone: 'purple' },
    { title: 'Staf & Eksternal', value: members.filter((member) => member.type !== 'Siswa').length, icon: UserCheck, tone: 'green' },
  ]

  function submitMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onAdd({ name: name.trim(), email: email.trim(), number: number.trim(), type })
    setName('')
    setEmail('')
    setNumber('')
    setType('Siswa')
    setAdding(false)
    setAddedPending(true)
  }

  return (
    <section className="category-management-page">
      <div className="category-stats-grid">
        {stats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`category-stat-card ${tone}`}><span className={`category-stat-icon ${tone}`}><Icon size={22} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
      </div>
      <section className="panel category-management-panel">
        <div className="category-management-toolbar member-list-toolbar">
          <label className="category-management-search"><Search size={19} /><input value={search} onChange={(event) => { onSearch(event.target.value); setPage(1) }} placeholder="Cari nama, email, atau nomor anggota..." aria-label="Cari anggota" /></label>
          <button type="button" className="category-reset-button" onClick={() => { onSearch(''); setPage(1) }}><RefreshCw size={17} /> Reset</button>
          <button type="button" className="primary-action category-add-button" onClick={() => setAdding((current) => !current)}><Plus size={18} /> {adding ? 'Tutup Formulir' : 'Tambah Anggota'}</button>
        </div>
        {addedPending && <p className="member-pending-notice" role="status">Pendaftaran baru masuk ke Verifikasi Anggota. Anggota akan tampil di sini setelah disetujui.</p>}
        {adding && <form className="member-add-form" onSubmit={submitMember}>
          <div className="member-add-form-heading"><strong>Tambah pendaftaran anggota</strong><span>Anggota baru akan menunggu persetujuan pustakawan.</span></div>
          <div className="member-add-form-fields">
            <label>Nama lengkap<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Masukkan nama lengkap" /></label>
            <label>Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" /></label>
            <label>Nomor anggota / kelas<input required value={number} onChange={(event) => setNumber(event.target.value)} placeholder="Contoh: XI RPL 1" /></label>
            <label>Jenis anggota<select value={type} onChange={(event) => setType(event.target.value as Member['type'])}><option>Siswa</option><option>Staf</option><option>Eksternal</option></select></label>
          </div>
          <div className="member-add-form-actions"><button type="button" className="secondary-action" onClick={() => setAdding(false)}>Batal</button><button type="submit" className="primary-action"><Plus size={16} /> Kirim ke Verifikasi</button></div>
        </form>}
        <div className="table-scroll category-management-table-scroll">
          <table className="category-management-table member-management-table mobile-card-table">
            <thead><tr><th>No</th><th>Anggota</th><th>Jenis</th><th>No. Anggota / Kelas</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>{visible.map((member, index) => <tr key={member.id}>
              <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
              <td data-label="Anggota"><span className="member-name-cell"><i>{member.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</i><span><strong>{member.name}</strong><small>{member.email}</small></span></span></td>
              <td data-label="Jenis">{member.type}</td>
              <td data-label="No. Anggota / Kelas">{member.number}</td>
              <td data-label="Status"><span className="member-status-pill active"><i />Disetujui</span></td>
              <td data-label="Aksi"><span className="catalog-row-actions"><button type="button" className="book-row-action delete" onClick={() => onDelete(member)} aria-label={`Hapus anggota ${member.name}`}><Trash2 size={15} /></button></span></td>
            </tr>)}</tbody>
          </table>
          {members.length === 0 && <EmptyState title={search ? 'Anggota tidak ditemukan' : 'Belum ada anggota disetujui'} message={search ? 'Coba ubah kata pencarian.' : 'Pendaftar akan tampil di sini setelah disetujui melalui menu Verifikasi Anggota.'} />}
        </div>
        <footer className="books-pagination category-management-pagination">
          <span>Menampilkan {members.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, members.length)} dari {members.length} data</span>
          <nav aria-label="Halaman daftar anggota">
            <button type="button" aria-label="Halaman anggota sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
            {pageNumbers.map((number) => <span className="pagination-item" key={number}><button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
            <button type="button" aria-label="Halaman anggota berikutnya" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
          </nav>
        </footer>
      </section>
    </section>
  )
}

function VerificationPage({ members, onStatus, onDelete }: {
  members: Member[]
  onStatus: (id: number, status: Member['status'], rejectionReason?: string) => void | Promise<void>
  onDelete: (member: Member) => void
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'Semua' | 'Menunggu' | 'Ditolak'>('Semua')
  const [page, setPage] = useState(1)
  const [rejectingMember, setRejectingMember] = useState<Member | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const pageSize = 5
  const reviewable = members.filter((member) => member.status !== 'Aktif')
  const normalizedQuery = query.trim().toLocaleLowerCase('id')
  const filtered = reviewable.filter((member) => (filter === 'Semua' || member.status === filter) && `${member.name} ${member.email} ${member.number} ${member.identityNumber ?? ''} ${member.phone ?? ''}`.toLocaleLowerCase('id').includes(normalizedQuery))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageNumbers = pageCount <= 5
    ? Array.from({ length: pageCount }, (_, index) => index + 1)
    : Array.from(new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])).filter((number) => number > 0 && number <= pageCount).sort((a, b) => a - b)
  const stats = [
    { title: 'Menunggu Persetujuan', value: members.filter((member) => member.status === 'Menunggu').length, icon: Clock3, tone: 'orange' },
    { title: 'Disetujui', value: members.filter((member) => member.status === 'Aktif').length, icon: CheckCircle2, tone: 'green' },
    { title: 'Ditolak', value: members.filter((member) => member.status === 'Ditolak').length, icon: X, tone: 'purple' },
  ]
  const filterOptions: CompactFilterOption[] = [
    { value: 'Semua', label: 'Semua', icon: UsersRound },
    { value: 'Menunggu', label: 'Menunggu', icon: Clock3 },
    { value: 'Ditolak', label: 'Ditolak', icon: X },
  ]

  function submitRejection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rejectingMember || !rejectionReason.trim()) return
    void onStatus(rejectingMember.id, 'Ditolak', rejectionReason.trim())
    setRejectingMember(null)
    setRejectionReason('')
  }

  return (
    <section className="category-management-page">
      <div className="category-stats-grid">
        {stats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`category-stat-card ${tone}`}><span className={`category-stat-icon ${tone}`}><Icon size={22} /></span><div><span>{title}</span><strong>{value.toLocaleString('id')}</strong></div></article>)}
      </div>
      <section className="panel category-management-panel">
        <div className="category-management-toolbar verification-list-toolbar">
          <label className="category-management-search"><Search size={19} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Cari nama, email, atau nomor anggota..." aria-label="Cari pendaftar" /></label>
          <button type="button" className="category-reset-button" onClick={() => { setQuery(''); setFilter('Semua'); setPage(1) }}><RefreshCw size={17} /> Reset</button>
          <CompactFilterDropdown
            id="verification-status-filter"
            className="verification-filter-dropdown"
            ariaLabel="Filter status verifikasi"
            value={filter}
            options={filterOptions}
            triggerIcon={Filter}
            onChange={(value) => {
              if (value === 'Semua' || value === 'Menunggu' || value === 'Ditolak') setFilter(value)
              setPage(1)
            }}
          />
        </div>
        <div className="table-scroll category-management-table-scroll">
          <table className="category-management-table member-management-table verification-management-table mobile-card-table">
            <thead><tr><th>No</th><th>Pendaftar</th><th>Jenis</th><th>No. Anggota / Kelas</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>{visible.map((member, index) => <tr key={member.id}>
              <td data-label="No">{(currentPage - 1) * pageSize + index + 1}</td>
              <td data-label="Pendaftar"><span className="member-name-cell"><i>{member.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</i><span><strong>{member.name}</strong><small>{member.email || 'Email tidak dicantumkan'}</small></span></span></td>
              <td data-label="Jenis">{member.type}</td>
              <td data-label="No. Anggota / Kelas">{member.number}</td>
              <td data-label="Status"><span className={`member-status-pill ${member.status === 'Menunggu' ? 'pending' : 'rejected'}`}><i />{member.status}</span></td>
              <td data-label="Aksi"><span className="member-verification-actions">
                {member.registrationId !== undefined && <button type="button" className="member-detail-action" onClick={() => setSelectedMember(member)} aria-label={`Lihat data ${member.name}`}><Eye size={15} /> Detail</button>}
                {(member.status === 'Menunggu' || member.registrationId === undefined) && <button type="button" className="approve-button" onClick={() => onStatus(member.id, 'Aktif')} aria-label={`Setujui ${member.name}`}><Check size={15} /> Setujui</button>}
                {member.status === 'Menunggu'
                  ? <button type="button" className="reject-button" onClick={() => { setRejectingMember(member); setRejectionReason('') }} aria-label={`Tolak ${member.name}`}><X size={15} /> Tolak</button>
                  : <button type="button" className="book-row-action delete" onClick={() => onDelete(member)} aria-label={`Hapus pendaftar ${member.name}`}><Trash2 size={15} /></button>}
              </span></td>
            </tr>)}</tbody>
          </table>
          {filtered.length === 0 && <EmptyState title={query ? 'Pendaftar tidak ditemukan' : 'Tidak ada pendaftaran'} message={query ? 'Coba ubah kata pencarian.' : filter === 'Ditolak' ? 'Tidak ada pendaftaran yang ditolak.' : 'Pendaftar baru akan tampil di sini.'} />}
        </div>
        <footer className="books-pagination category-management-pagination">
          <span>Menampilkan {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length} data</span>
          <nav aria-label="Halaman daftar verifikasi anggota">
            <button type="button" aria-label="Halaman verifikasi sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button>
            {pageNumbers.map((number) => <span className="pagination-item" key={number}><button type="button" className={currentPage === number ? 'active' : ''} aria-current={currentPage === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button></span>)}
            <button type="button" aria-label="Halaman verifikasi berikutnya" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button>
          </nav>
        </footer>
      </section>
      {selectedMember && <section className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedMember(null) }}>
        <div className="data-dialog member-registration-detail" role="dialog" aria-modal="true" aria-labelledby="registration-detail-title">
          <div className="dialog-heading"><div><span className="content-eyebrow">DATA PENDAFTAR</span><h2 id="registration-detail-title">{selectedMember.name}</h2></div><button type="button" onClick={() => setSelectedMember(null)} aria-label="Tutup detail"><X size={19} /></button></div>
          <dl className="member-registration-detail-grid">
            <div><dt>NIK / NIS / NIP</dt><dd>{selectedMember.identityNumber || '—'}</dd></div>
            <div><dt>Jenis kelamin</dt><dd>{selectedMember.gender || '—'}</dd></div>
            <div><dt>Tanggal lahir</dt><dd>{selectedMember.dateOfBirth || '—'}</dd></div>
            <div><dt>Jenis pengguna</dt><dd>{selectedMember.type}</dd></div>
            <div><dt>Sekolah / instansi</dt><dd>{selectedMember.institution || '—'}</dd></div>
            <div><dt>Kelas / pekerjaan</dt><dd>{selectedMember.classOrJob || '—'}</dd></div>
            <div><dt>Nomor telepon</dt><dd>{selectedMember.phone || '—'}</dd></div>
            <div><dt>Email</dt><dd>{selectedMember.email || 'Tidak dicantumkan'}</dd></div>
            <div className="member-registration-address"><dt>Alamat</dt><dd>{selectedMember.address || '—'}</dd></div>
            {selectedMember.rejectionReason && <div className="member-registration-address"><dt>Alasan penolakan</dt><dd>{selectedMember.rejectionReason}</dd></div>}
          </dl>
        </div>
      </section>}
      {rejectingMember && <section className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setRejectingMember(null) }}>
        <div className="data-dialog" role="dialog" aria-modal="true" aria-labelledby="member-rejection-title">
          <div className="dialog-heading"><div><span className="content-eyebrow">VERIFIKASI ANGGOTA</span><h2 id="member-rejection-title">Tolak pendaftaran</h2></div><button type="button" onClick={() => setRejectingMember(null)} aria-label="Tutup formulir penolakan"><X size={19} /></button></div>
          <form className="dialog-form" onSubmit={submitRejection}>
            <p className="member-rejection-explanation">Berikan alasan penolakan untuk {rejectingMember.name}. Alasan ini akan dikirim melalui email jika pendaftar mencantumkannya.</p>
            <label>Alasan penolakan<textarea required maxLength={1000} rows={4} value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Contoh: Data identitas perlu diperbaiki." /></label>
            <div className="dialog-actions"><button type="button" className="secondary-action" onClick={() => setRejectingMember(null)}>Batal</button><button type="submit" className="reject-button"><X size={15} /> Tolak Pendaftaran</button></div>
          </form>
        </div>
      </section>}
    </section>
  )
}

type CirculationStat = {
  title: string
  value: number
  note: string
  icon: LucideIcon
  tone: 'blue' | 'purple' | 'green' | 'orange'
}

function CirculationStats({ stats }: { stats: CirculationStat[] }) {
  return (
    <div className="circulation-stats-grid">
      {stats.map(({ title, value, note, icon: Icon, tone }) => (
        <article className={`circulation-stat-card ${tone}`} key={title}>
          <span className="circulation-stat-icon"><Icon size={20} /></span>
          <div><span>{title}</span><strong>{value.toLocaleString('id')}</strong><small>{note}</small></div>
        </article>
      ))}
    </div>
  )
}

function CirculationMember({ name, detail }: { name: string; detail?: string }) {
  const initials = name.split(' ').map((word) => word[0]).join('').slice(0, 2)
  return <span className="circulation-member"><i>{initials}</i><span><strong>{name}</strong>{detail && <small>{detail}</small>}</span></span>
}

function CirculationBook({ title }: { title: string }) {
  return <span className="circulation-book"><i><BookOpen size={16} /></i><strong>{title}</strong></span>
}

function CirculationQuantity({ quantity }: { quantity: number }) {
  return <span className="circulation-quantity"><BookCopy size={14} /><strong>{quantity}</strong><small>buku</small></span>
}

function CirculationSearch({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="circulation-search"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Cari peminjam atau buku..." aria-label={label} /></label>
}

function CirculationDate({ children }: { children: string }) {
  return <span className="circulation-date"><CalendarDays size={14} />{children}</span>
}

function RequestsPage({ loans, onStatus }: { loans: Loan[]; onStatus: (id: number, status: Loan['status']) => void }) {
  const stats: CirculationStat[] = [
    { title: 'Menunggu persetujuan', value: loans.length, note: 'Pengajuan perlu ditinjau', icon: Clock3, tone: 'orange' },
    { title: 'Anggota mengajukan', value: new Set(loans.map((loan) => loan.name)).size, note: 'Anggota berbeda', icon: UsersRound, tone: 'blue' },
    { title: 'Judul diajukan', value: new Set(loans.map((loan) => loan.title)).size, note: 'Judul buku berbeda', icon: BookOpen, tone: 'purple' },
  ]

  return (
    <div className="circulation-page requests-page">
      <CirculationStats stats={stats} />
      <section className="panel data-panel circulation-panel">
        <div className="section-intro">
          <div><h2>Pengajuan peminjaman</h2><p>Tinjau permintaan anggota dan tentukan persetujuan peminjaman.</p></div>
          <span className="section-icon circulation-heading-icon requests"><BookCopy size={20} /></span>
        </div>
        <PageToolbar count={loans.length} />
        <div className="request-list">
          {loans.map((loan) => (
            <article className="request-card circulation-request-card" key={loan.id}>
              <span className="request-book-icon"><BookOpen size={20} /></span>
              <div className="request-main">
                <div className="circulation-request-heading"><strong>{loan.title}</strong><span>REQ-{loan.id}</span></div>
                <CirculationMember name={loan.name} detail={loan.className} />
                <div className="circulation-request-meta">
                  <div className="circulation-request-dates"><CirculationDate>{formatIsoDate(loan.date)}</CirculationDate><span>Rencana kembali</span><CirculationDate>{formatIsoDate(loan.due)}</CirculationDate></div>
                  <span className="circulation-request-quantity"><BookCopy size={14} /><span>Jumlah buku</span><strong>{loan.quantity}</strong></span>
                </div>
              </div>
              <div className="request-actions">
                <button type="button" className="approve-button" onClick={() => onStatus(loan.id, 'Dipinjam')}><Check size={15} /> Setujui</button>
                <button type="button" className="reject-button" onClick={() => onStatus(loan.id, 'Ditolak')}><X size={15} /> Tolak</button>
              </div>
            </article>
          ))}
          {loans.length === 0 && <EmptyState title="Tidak ada pengajuan baru" message="Permintaan peminjaman baru akan tampil di sini." />}
        </div>
      </section>
    </div>
  )
}

function ActiveLoansPage({ loans, onReturn }: { loans: Loan[]; onReturn: (id: number) => void }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('id')
  const filteredLoans = loans.filter((loan) => `${loan.name} ${loan.className} ${loan.title} ${formatIsoDate(loan.date)} ${formatIsoDate(loan.due)} ${getLoanStatus(loan)} ${loan.quantity}`.toLocaleLowerCase('id').includes(query))
  const stats: CirculationStat[] = [
    { title: 'Sedang dipinjam', value: loans.length, note: 'Transaksi masih berjalan', icon: BookCopy, tone: 'blue' },
    { title: 'Peminjam aktif', value: new Set(loans.map((loan) => loan.name)).size, note: 'Anggota berbeda', icon: UsersRound, tone: 'green' },
    { title: 'Judul dipinjam', value: new Set(loans.map((loan) => loan.title)).size, note: 'Judul buku berbeda', icon: BookOpen, tone: 'purple' },
  ]

  return (
    <div className="circulation-page active-loans-page">
      <CirculationStats stats={stats} />
      <section className="panel data-panel circulation-panel">
        <div className="section-intro">
          <div><h2>Peminjaman aktif</h2><p>Pantau buku yang sedang dipinjam dan catat saat sudah dikembalikan.</p></div>
          <CirculationSearch value={search} onChange={setSearch} label="Cari peminjaman aktif" />
        </div>
        <PageToolbar count={filteredLoans.length} />
        <div className="table-scroll circulation-table-scroll">
          <table className="circulation-table active-table mobile-card-table">
            <thead><tr><th>PEMINJAM</th><th>JUDUL BUKU</th><th>JUMLAH BUKU</th><th>TANGGAL PINJAM</th><th>JATUH TEMPO</th><th>STATUS</th><th>AKSI</th></tr></thead>
            <tbody>{filteredLoans.map((loan) => (
              <tr key={loan.id}>
                <td data-label="Peminjam"><CirculationMember name={loan.name} detail={loan.className} /></td>
                <td data-label="Judul Buku"><CirculationBook title={loan.title} /></td>
                <td data-label="Jumlah Buku"><CirculationQuantity quantity={loan.quantity} /></td>
                <td data-label="Tanggal Pinjam"><CirculationDate>{formatIsoDate(loan.date)}</CirculationDate></td>
                <td data-label="Jatuh Tempo"><CirculationDate>{formatIsoDate(loan.due)}</CirculationDate></td>
                <td data-label="Status"><StatusBadge status={getLoanStatus(loan)} /></td>
                <td data-label="Aksi"><button type="button" className="return-action" onClick={() => onReturn(loan.id)}><Undo2 size={15} /> Catat kembali</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filteredLoans.length === 0 && <EmptyState title={query ? 'Tidak ada hasil pencarian' : 'Tidak ada peminjaman aktif'} message={query ? 'Coba kata kunci lain.' : 'Peminjaman yang disetujui akan muncul di sini.'} />}
        </div>
      </section>
    </div>
  )
}

function ReturnsPage({ returnRecords }: { returnRecords: ReturnRecord[] }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('id')
  const filteredReturns = returnRecords.filter((record) => `${record.memberName} ${record.memberId} ${record.className} ${record.bookTitle} ${record.bookCode} ${record.bookCondition} ${record.returnedAt} ${record.quantity}`.toLocaleLowerCase('id').includes(query))
  const stats: CirculationStat[] = [
    { title: 'Buku dikembalikan', value: returnRecords.reduce((total, record) => total + record.quantity, 0), note: 'Total eksemplar', icon: Undo2, tone: 'green' },
    { title: 'Anggota dilayani', value: new Set(returnRecords.map((record) => record.memberId === '—' ? record.memberName : record.memberId)).size, note: 'Anggota berbeda', icon: UsersRound, tone: 'blue' },
    { title: 'Terlambat', value: returnRecords.filter((record) => getReturnDelayDays(record) > 0).length, note: 'Transaksi terlambat', icon: Clock3, tone: 'orange' },
  ]

  return (
    <div className="circulation-page returns-page">
      <CirculationStats stats={stats} />
      <section className="panel data-panel circulation-panel">
        <div className="section-intro">
          <div><h2>Pengembalian buku</h2><p>Daftar buku yang telah kembali dan siap dipinjam oleh anggota lain.</p></div>
          <CirculationSearch value={search} onChange={setSearch} label="Cari pengembalian buku" />
        </div>
        <PageToolbar count={filteredReturns.length} />
        <div className="table-scroll circulation-table-scroll">
          <table className="circulation-table returns-table mobile-card-table">
            <thead><tr><th>PEMINJAM</th><th>JUDUL BUKU</th><th>JUMLAH BUKU</th><th>TANGGAL KEMBALI</th><th>STATUS BUKU</th><th>STATUS TRANSAKSI</th></tr></thead>
            <tbody>{filteredReturns.map((record) => (
              <tr key={record.id}>
                <td data-label="Peminjam"><CirculationMember name={record.memberName} detail={record.className} /></td>
                <td data-label="Judul Buku"><CirculationBook title={record.bookTitle} /></td>
                <td data-label="Jumlah Buku"><CirculationQuantity quantity={record.quantity} /></td>
                <td data-label="Tanggal Kembali"><CirculationDate>{formatIsoDate(record.returnedAt)}</CirculationDate></td>
                <td data-label="Status Buku"><StatusBadge status={record.bookCondition} /></td>
                <td data-label="Status Transaksi"><StatusBadge status="Dikembalikan" /></td>
              </tr>
            ))}</tbody>
          </table>
          {filteredReturns.length === 0 && <EmptyState title={query ? 'Tidak ada hasil pencarian' : 'Belum ada pengembalian baru'} message={query ? 'Coba kata kunci lain.' : 'Pengembalian tercatat akan muncul di sini.'} />}
        </div>
      </section>
    </div>
  )
}

function HistoryPage({ transactions }: { transactions: Transaction[] }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('id')
  const filteredTransactions = transactions.filter((transaction) => `${transaction.name} ${transaction.title} ${transaction.action} ${transaction.date} ${transaction.status} ${transaction.quantity ?? ''}`.toLocaleLowerCase('id').includes(query))
  const stats: CirculationStat[] = [
    { title: 'Transaksi tercatat', value: transactions.length, note: 'Seluruh aktivitas', icon: Activity, tone: 'blue' },
    { title: 'Peminjaman berjalan', value: transactions.filter((item) => item.status === 'Dipinjam').length, note: 'Status masih aktif', icon: BookCopy, tone: 'purple' },
    { title: 'Transaksi selesai', value: transactions.filter((item) => item.status === 'Selesai').length, note: 'Sudah dituntaskan', icon: CheckCircle2, tone: 'green' },
  ]

  return (
    <div className="circulation-page history-page">
      <CirculationStats stats={stats} />
      <section className="panel data-panel circulation-panel">
        <div className="section-intro">
          <div><h2>Riwayat transaksi</h2><p>Telusuri aktivitas anggota dan pergerakan koleksi perpustakaan.</p></div>
          <CirculationSearch value={search} onChange={setSearch} label="Cari riwayat transaksi" />
        </div>
        <PageToolbar count={filteredTransactions.length} />
        <div className="table-scroll circulation-table-scroll">
          <table className="circulation-table history-table mobile-card-table">
            <thead><tr><th>AKTIVITAS</th><th>ANGGOTA</th><th>ITEM</th><th>JUMLAH BUKU</th><th>WAKTU</th><th>STATUS</th></tr></thead>
            <tbody>{filteredTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td data-label="Aktivitas"><span className={`circulation-activity ${transaction.status === 'Selesai' ? 'complete' : transaction.status === 'Menunggu' ? 'pending' : 'active'}`}><Activity size={14} />{transaction.action}</span></td>
                <td data-label="Anggota"><CirculationMember name={transaction.name} /></td>
                <td data-label="Item"><CirculationBook title={transaction.title} /></td>
                <td data-label="Jumlah Buku">{transaction.quantity === undefined ? '—' : <CirculationQuantity quantity={transaction.quantity} />}</td>
                <td data-label="Waktu"><CirculationDate>{transaction.date}</CirculationDate></td>
                <td data-label="Status"><StatusBadge status={transaction.status} /></td>
              </tr>
            ))}</tbody>
          </table>
          {filteredTransactions.length === 0 && <EmptyState title={query ? 'Tidak ada hasil pencarian' : 'Belum ada riwayat transaksi'} message={query ? 'Coba kata kunci lain.' : 'Transaksi baru akan muncul di sini.'} />}
        </div>
      </section>
    </div>
  )
}

function ReportsPage({ books, copies, members, loans, transactions }: { books: Book[]; copies: Copy[]; members: Member[]; loans: Loan[]; transactions: Transaction[] }) {
  function exportReport() {
    const rows = [['Ringkasan', 'Jumlah'], ['Judul buku', books.length], ['Eksemplar', copies.length], ['Anggota terdaftar', members.length], ['Peminjaman aktif', loans.filter((loan) => loan.status === 'Dipinjam').length], ['Total transaksi', transactions.length]]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    link.download = 'laporan-perpustakaan.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }
  const reportCards = [
    { title: 'Judul buku', value: books.length, icon: BookOpen, tone: 'blue' },
    { title: 'Eksemplar tercatat', value: copies.length, icon: BookCopy, tone: 'purple' },
    { title: 'Anggota aktif', value: members.filter((member) => member.status === 'Aktif').length, icon: UsersRound, tone: 'green' },
    { title: 'Peminjaman aktif', value: loans.filter((loan) => loan.status === 'Dipinjam').length, icon: Clock3, tone: 'orange' },
  ]
  const categoryRows = Array.from(new Set(books.map((book) => book.category))).map((category) => {
    const count = books.filter((book) => book.category === category).length
    const percent = books.length ? Math.max(12, Math.round(count / books.length * 100)) : 0
    return { category, count, percent, tone: getCategoryTone(category) }
  })

  return (
    <div className="reports-page">
      <section className="panel reports-summary">
        <div className="section-intro">
          <div><h2>Ringkasan perpustakaan</h2><p>Rekap data berdasarkan aktivitas frontend saat ini.</p></div>
          <button type="button" className="primary-action" onClick={exportReport}><ArrowDownToLine size={16} /> Unduh CSV</button>
        </div>
        <div className="report-stats">
          {reportCards.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`report-stat-card ${tone}`}><span><Icon size={20} /></span><strong>{value.toLocaleString('id')}</strong><small>{title}</small></article>)}
        </div>
      </section>
      <section className="panel category-report">
        <div className="panel-heading"><div><h2><FileBarChart size={19} /> Rekap koleksi per kategori</h2><p>Jumlah judul buku berdasarkan kategori.</p></div></div>
        {categoryRows.map(({ category, count, percent, tone }) => <div className={`category-report-row ${tone}`} key={category}><span>{category}</span><div><i style={{ width: `${percent}%` }} /></div><strong>{count} judul</strong></div>)}
      </section>
    </div>
  )
}

function SearchStatsPage({ searches, query, setQuery }: { searches: SearchLog[]; query: string; setQuery: (value: string) => void }) {
  const filtered = searches
    .filter((item) => item.term.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id')))
    .sort((a, b) => b.count - a.count)
  const totalSearches = searches.reduce((total, item) => total + item.count, 0)
  const averageResults = searches.length
    ? searches.reduce((total, item) => total + item.result, 0) / searches.length
    : 0
  const topSearchCount = Math.max(...searches.map((item) => item.count), 0)
  const stats = [
    { title: 'Total Pencarian', value: totalSearches, icon: Search, tone: 'blue' },
    { title: 'Kata Kunci Tercatat', value: searches.length, icon: Tags, tone: 'purple' },
    { title: 'Rata-rata Hasil', value: averageResults, icon: BookOpen, tone: 'green' },
    { title: 'Pencarian Tertinggi', value: topSearchCount, icon: Activity, tone: 'orange' },
  ]
  const tones = ['blue', 'purple', 'green', 'orange', 'pink']

  return (
    <div className="search-statistics-page">
      <div className="report-stats search-overview-stats">
        {stats.map(({ title, value, icon: Icon, tone }) => <article key={title} className={`report-stat-card ${tone}`}><span><Icon size={20} /></span><strong>{value.toLocaleString('id', { maximumFractionDigits: 1 })}</strong><small>{title}</small></article>)}
      </div>
      <section className="panel search-analytics-panel">
        <div className="search-analytics-heading">
          <div><h2><Search size={19} /> Tren pencarian populer</h2><p>Frekuensi kata kunci dan jumlah buku yang ditemukan.</p></div>
          <span className="search-term-count">{filtered.length} kata kunci</span>
        </div>
        <div className="search-analytics-toolbar">
          <label className="category-management-search"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kata kunci..." aria-label="Cari kata kunci pencarian" /></label>
          <button type="button" className="category-reset-button" onClick={() => setQuery('')}><RefreshCw size={17} /> Reset</button>
        </div>
        <div className="search-ranking-list">
          {filtered.map((item, index) => {
            const tone = tones[index % tones.length]
            const share = totalSearches ? Math.round(item.count / totalSearches * 100) : 0
            return (
              <article className={`search-ranking-row ${tone}`} key={item.term}>
                <span className="search-ranking-position">{String(index + 1).padStart(2, '0')}</span>
                <div className="search-ranking-copy"><strong>{item.term}</strong><small>{item.result} hasil ditemukan · {item.date}</small></div>
                <div className="search-ranking-meter"><div><i style={{ width: `${Math.max(share, item.count ? 3 : 0)}%` }} /></div><small>{share}% dari seluruh pencarian</small></div>
                <div className="search-ranking-total"><strong>{item.count.toLocaleString('id')}</strong><small>pencarian</small></div>
              </article>
            )
          })}
          {filtered.length === 0 && <EmptyState title="Pencarian tidak ditemukan" message={query ? 'Coba ubah kata kunci pencarian.' : 'Belum ada data pencarian untuk ditampilkan.'} />}
        </div>
      </section>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLocaleLowerCase('id')
  const tone = normalized.includes('tolak') ? 'danger' : normalized.includes('menunggu') || normalized.includes('terlambat') ? 'warning' : normalized.includes('dipinjam') ? 'blue' : normalized.includes('perawatan') ? 'neutral' : 'success'
  return <span className={`status-badge ${tone}`}><i />{status}</span>
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="librarian-empty"><span><Search size={20} /></span><strong>{title}</strong><small>{message}</small></div>
}
