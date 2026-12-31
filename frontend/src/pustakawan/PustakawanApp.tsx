import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Bell,
  BookCopy,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Eye,
  EyeOff,
  FileBarChart,
  LayoutDashboard,
  LibraryBig,
  LockKeyhole,
  Mail,
  LogOut,
  Menu,
  Plus,
  Search,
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
import './PustakawanApp.css'

type MenuId =
  | 'dashboard'
  | 'books'
  | 'copies'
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
  type: 'Siswa' | 'Staf' | 'Eksternal'
  number: string
  status: 'Aktif' | 'Menunggu' | 'Ditolak'
}

type Loan = {
  id: number
  name: string
  className: string
  title: string
  date: string
  due: string
  status: 'Menunggu' | 'Dipinjam' | 'Dikembalikan' | 'Ditolak'
}

type Transaction = {
  id: number
  name: string
  title: string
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

const initialLoans: Loan[] = [
  { id: 201, name: 'Budi Santoso', className: 'XII RPL 2', title: 'Laskar Pelangi', date: '30 Des 2026', due: '06 Jan 2027', status: 'Menunggu' },
  { id: 202, name: 'Siti Aisyah', className: 'X RPL 1', title: 'Pemrograman Web', date: '30 Des 2026', due: '06 Jan 2027', status: 'Menunggu' },
  { id: 203, name: 'Dimas Pratama', className: 'XI TKJ 1', title: 'Laut Bercerita', date: '27 Des 2026', due: '03 Jan 2027', status: 'Dipinjam' },
  { id: 204, name: 'Nadia Putri', className: 'XII RPL 1', title: 'Sejarah Nusantara', date: '24 Des 2026', due: '31 Des 2026', status: 'Dipinjam' },
]

const initialTransactions: Transaction[] = [
  { id: 1, name: 'Dimas Pratama', title: 'Laut Bercerita', action: 'Peminjaman disetujui', date: '30 Des 2026, 09.20', status: 'Dipinjam' },
  { id: 2, name: 'Nadia Putri', title: 'Sejarah Nusantara', action: 'Peminjaman disetujui', date: '30 Des 2026, 08.45', status: 'Dipinjam' },
  { id: 3, name: 'Siti Aisyah', title: 'Bung Karno Penyambung Lidah Rakyat', action: 'Buku dikembalikan', date: '29 Des 2026, 14.10', status: 'Selesai' },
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

function readAuth() {
  try {
    return localStorage.getItem(authKey) === 'signed-in'
  } catch {
    return false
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
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [topbarMenuOpen, setTopbarMenuOpen] = useState(false)
  const [books, setBooks] = useState(initialBooks)
  const [copies, setCopies] = useState(initialCopies)
  const [members, setMembers] = useState(initialMembers)
  const [loans, setLoans] = useState(initialLoans)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [searches] = useState(initialSearches)
  const [bookDialog, setBookDialog] = useState<Book | null | undefined>(undefined)
  const [memberSearch, setMemberSearch] = useState('')
  const [searchFilter, setSearchFilter] = useState('')
  const isRegister = location.pathname.endsWith('/register')
  const activeMenu = parseMenu(location.pathname)

  function navigate(nextPath: string) {
    routerNavigate(nextPath)
    setMobileSidebar(false)
    setProfileMenuOpen(false)
    setTopbarMenuOpen(false)
  }

  function signIn() {
    localStorage.setItem(authKey, 'signed-in')
    setSignedIn(true)
    navigate('/pustakawan/dashboard')
  }

  function signOut() {
    localStorage.removeItem(authKey)
    setSignedIn(false)
    navigate('/login')
  }

  function addTransaction(name: string, title: string, action: string, status: string) {
    setTransactions((current) => [{
      id: Date.now(),
      name,
      title,
      action,
      date: 'Baru saja',
      status,
    }, ...current])
  }

  function updateMember(id: number, status: Member['status']) {
    const member = members.find((item) => item.id === id)
    if (!member) return
    setMembers((current) => current.map((item) => item.id === id ? { ...item, status } : item))
    addTransaction(member.name, 'Pendaftaran anggota', status === 'Aktif' ? 'Pendaftaran diterima' : 'Pendaftaran ditolak', status)
  }

  function updateLoan(id: number, status: Loan['status']) {
    const loan = loans.find((item) => item.id === id)
    if (!loan) return
    setLoans((current) => current.map((item) => item.id === id ? { ...item, status } : item))
    addTransaction(loan.name, loan.title, status === 'Dipinjam' ? 'Peminjaman disetujui' : status === 'Dikembalikan' ? 'Buku dikembalikan' : 'Pengajuan ditolak', status)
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
    return members.filter((member) => `${member.name} ${member.email} ${member.number}`.toLocaleLowerCase('id').includes(term))
  }, [memberSearch, members])

  if (!signedIn) {
    return (
      <AuthPage
        isRegister={isRegister}
        onChangeMode={(register) => {
          navigate(register ? '/register' : '/login')
        }}
        onSubmit={signIn}
      />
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
          <div className="sidebar-help"><span><CircleHelp size={17} /></span><div><strong>Butuh bantuan?</strong><small>Pusat bantuan pustakawan</small></div><ChevronRight size={15} /></div>
          <div className="librarian-account-wrap">
            {profileMenuOpen && <div className="librarian-account-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => navigate('/pustakawan/profile')}><UserRound size={17} /> Profil Saya</button>
              <button type="button" role="menuitem" onClick={signOut}><LogOut size={17} /> Keluar</button>
            </div>}
            <button type="button" className={`librarian-account ${profileMenuOpen ? 'is-open' : ''}`} onClick={() => { setTopbarMenuOpen(false); setProfileMenuOpen((open) => !open) }} aria-haspopup="menu" aria-expanded={profileMenuOpen}>
              <span className="librarian-avatar">SN</span>
              <span><strong>Siti Nurhaliza</strong><small>Pustakawan</small></span>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="librarian-main">
        <header className="librarian-topbar">
          <button type="button" className="mobile-menu-button" onClick={() => setMobileSidebar(true)} aria-label="Buka menu"><Menu size={21} /></button>
          {activeMenu !== 'books' && activeMenu !== 'copies' && <label className="librarian-global-search"><Search size={18} /><input value={memberSearch} onChange={(event) => setMemberSearch(event.target.value)} placeholder="Cari anggota..." aria-label="Cari anggota" /><kbd>Ctrl K</kbd></label>}
          <div className="topbar-right">
            <button type="button" className="topbar-icon-button" aria-label="Notifikasi"><Bell size={19} /><i /></button>
            <span className="topbar-divider" />
            <div className="topbar-account-wrap">
              <button type="button" className={`topbar-account-button ${topbarMenuOpen ? 'is-open' : ''}`} onClick={() => { setProfileMenuOpen(false); setTopbarMenuOpen((open) => !open) }} aria-haspopup="menu" aria-expanded={topbarMenuOpen}>
                <span className="topbar-user-avatar">SN</span>
                <span className="topbar-user-copy"><strong>Siti Nurhaliza</strong><small>Pustakawan</small></span>
                <ChevronDown size={16} className="topbar-chevron" />
              </button>
              {topbarMenuOpen && <div className="topbar-account-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => navigate('/pustakawan/profile')}><UserRound size={16} /> Profil Saya</button>
                <button type="button" role="menuitem" onClick={signOut}><LogOut size={16} /> Keluar</button>
              </div>}
            </div>
          </div>
        </header>

        <div className="librarian-content">
          <div className="content-heading">
            <div><span className="content-eyebrow">RUANG KERJA PUSTAKAWAN</span><h1>{menuTitles[activeMenu]}</h1><p>Kelola layanan perpustakaan dengan mudah dan efisien.</p></div>
            <span className="today-label">Rabu, 31 Desember 2026</span>
          </div>

          {activeMenu === 'dashboard' && <Dashboard books={books} members={members} loans={loans} transactions={transactions} navigate={navigate} />}
          {activeMenu === 'books' && <BooksPage books={books} onAdd={() => setBookDialog(null)} onEdit={setBookDialog} onDelete={(id) => setBooks((current) => current.filter((book) => book.id !== id))} />}
          {activeMenu === 'copies' && <CopiesPage copies={copies} books={books} setCopies={setCopies} />}
          {activeMenu === 'members' && <MembersPage members={filteredMembers} search={memberSearch} onSearch={setMemberSearch} onAdd={(member) => setMembers((current) => [...current, { ...member, id: Date.now(), status: 'Aktif' }])} onStatus={updateMember} />}
          {activeMenu === 'verification' && <VerificationPage members={members.filter((member) => member.status === 'Menunggu')} onStatus={updateMember} />}
          {activeMenu === 'requests' && <RequestsPage loans={loans.filter((loan) => loan.status === 'Menunggu')} onStatus={updateLoan} />}
          {activeMenu === 'active' && <ActiveLoansPage loans={loans.filter((loan) => loan.status === 'Dipinjam')} onReturn={(id) => updateLoan(id, 'Dikembalikan')} />}
          {activeMenu === 'returns' && <ReturnsPage loans={loans.filter((loan) => loan.status === 'Dikembalikan')} />}
          {activeMenu === 'history' && <HistoryPage transactions={transactions} />}
          {activeMenu === 'reports' && <ReportsPage books={books} copies={copies} members={members} loans={loans} transactions={transactions} />}
          {activeMenu === 'searches' && <SearchStatsPage searches={searches} query={searchFilter} setQuery={setSearchFilter} />}
          {activeMenu === 'profile' && <PustakawanProfilePage />}
        </div>
      </main>
      {bookDialog !== undefined && <BookDialog book={bookDialog} onClose={() => setBookDialog(undefined)} onSave={(book) => {
        setBooks((current) => book.id ? current.map((item) => item.id === book.id ? book : item) : [...current, { ...book, id: Date.now() }])
        setBookDialog(undefined)
      }} />}
    </div>
  )
}

function BrandMark() {
  return <span className="auth-brand"><span className="auth-brand-icon"><BookOpen size={29} /></span><span className="auth-brand-copy"><strong>Pustaka<span>In</span></strong><small>Tekan, Bicara, Temukan Buku</small></span></span>
}

function AuthPage({ isRegister, onChangeMode, onSubmit }: { isRegister: boolean; onChangeMode: (register: boolean) => void; onSubmit: () => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isRegister && !name.trim()) {
      setError('Nama lengkap perlu diisi.')
      return
    }
    if (!email.includes('@') || password.length < 6) {
      setError('Masukkan email yang valid dan kata sandi minimal 6 karakter.')
      return
    }
    setError('')
    onSubmit()
  }
  return (
    <main className="auth-screen">
      <section className="auth-visual">
        <BrandMark />
        <div className="auth-visual-copy"><span>RUANG KERJA PUSTAKAWAN</span><h1>Kelola perpustakaan,<br />inspirasi lebih banyak.</h1><p>Satu ruang untuk merawat koleksi dan membantu setiap pembaca menemukan buku terbaik.</p></div>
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
          <h2>{isRegister ? 'Buat akun baru' : 'Selamat datang kembali!'}</h2>
          <p className="auth-intro">{isRegister ? 'Daftarkan akun pustakawan untuk mengelola perpustakaan.' : 'Masuk untuk melanjutkan pengelolaan perpustakaan.'}</p>
          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && <label>Nama lengkap<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Siti Nurhaliza" autoComplete="name" /></label>}
            <label className="auth-input-label">Email<span className="auth-input-wrap"><Mail size={18} /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="nama@sekolah.sch.id" autoComplete="email" /></span></label>
            <div className="password-field"><label htmlFor="auth-password">Kata sandi</label><span className="password-input-wrap"><LockKeyhole size={17} /><input id="auth-password" value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? 'text' : 'password'} placeholder="Masukkan kata sandi" autoComplete={isRegister ? 'new-password' : 'current-password'} /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></div>
            {!isRegister && <button type="button" className="auth-forgot" onClick={() => setError('Hubungi administrator perpustakaan untuk mengatur ulang kata sandi.')}>Lupa kata sandi?</button>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit">{isRegister ? 'Daftar sebagai Pustakawan' : 'Masuk ke Dashboard'} <ArrowRight size={17} /></button>
          </form>
          <div className="auth-divider"><span>atau</span></div>
          <button type="button" className="auth-secondary" onClick={() => { setError(''); onChangeMode(!isRegister) }}><LibraryBig size={16} /> {isRegister ? 'Masuk ke akun' : 'Daftar sekarang'}</button>
          {!isRegister && <p className="auth-demo-note">Demo frontend: email valid, kata sandi minimal 6 karakter.</p>}
          <p className="auth-security"><ShieldCheck size={14} /> Data Anda aman dan hanya disimpan di browser ini.</p>
          </div>
        </div>
      </section>
    </main>
  )
}

function Dashboard({ books, members, loans, transactions, navigate }: {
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
        <div><span className="hero-eyebrow"><span /> PUSTAKAWAN PUSTAKAIN</span><h2>Selamat datang,<br /><span>Siti Nurhaliza!</span></h2><p>Kelola perpustakaan dengan mudah<br className="hero-break" /> dan lebih efisien bersama PustakaIn.</p><button type="button" onClick={() => navigate('/pustakawan/books')}>Kelola koleksi <ArrowRight size={15} /></button></div>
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
  return (
    <section className="panel librarian-profile-panel">
      <div className="profile-hero">
        <span className="profile-large-avatar">SN</span>
        <div><span className="content-eyebrow">PROFIL PUSTAKAWAN</span><h2>Siti Nurhaliza</h2><p>Pengelola layanan dan koleksi PustakaIn</p></div>
        <StatusBadge status="Aktif" />
      </div>
      <div className="profile-details">
        <article><span>Alamat email</span><strong>siti.nurhaliza@pustakain.id</strong></article>
        <article><span>Peran</span><strong>Pustakawan</strong></article>
        <article><span>ID petugas</span><strong>PUST-001</strong></article>
        <article><span>Status akun</span><strong>Akun aktif</strong></article>
      </div>
    </section>
  )
}

function PageToolbar({ count, action, actionLabel = 'Tambah data', search, onSearch }: { count: number; action?: () => void; actionLabel?: string; search?: string; onSearch?: (value: string) => void }) {
  return <div className="page-toolbar"><span className="table-count">{count} data ditemukan</span><div className="toolbar-actions">{onSearch && <label className="table-search"><Search size={16} /><input value={search ?? ''} onChange={(event) => onSearch(event.target.value)} placeholder="Cari data..." /></label>}{action && <button type="button" className="primary-action" onClick={action}><Plus size={16} /> {actionLabel}</button>}</div></div>
}

function BooksPage({ books, onAdd, onEdit, onDelete }: { books: Book[]; onAdd: () => void; onEdit: (book: Book) => void; onDelete: (id: number) => void }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Daftar koleksi buku</h2><p>Tambah, ubah, dan kelola informasi koleksi perpustakaan.</p></div><span className="section-icon"><BookOpen size={20} /></span></div><PageToolbar count={books.length} action={onAdd} /><div className="table-scroll"><table><thead><tr><th>INFORMASI BUKU</th><th>KATEGORI</th><th>TAHUN</th><th>LOKASI RAK</th><th>EKSEMPLAR</th><th className="action-head">AKSI</th></tr></thead><tbody>{books.map((book) => <tr key={book.id}><td><span className="table-book"><i><BookOpen size={17} /></i><span><strong>{book.title}</strong><small>{book.author}</small></span></span></td><td><span className="category-chip">{book.category}</span></td><td>{book.year}</td><td>Rak {book.shelf}</td><td>{book.copies} buku</td><td><span className="row-actions"><button type="button" onClick={() => onEdit(book)} aria-label={`Edit ${book.title}`}><Pencil size={15} /></button><button type="button" onClick={() => onDelete(book.id)} aria-label={`Hapus ${book.title}`}><Trash2 size={15} /></button></span></td></tr>)}</tbody></table>{books.length === 0 && <EmptyState title="Belum ada data buku" message="Tambahkan buku pertama ke koleksi." />}</div></section>
}

function BookDialog({ book, onClose, onSave }: { book: Book | null; onClose: () => void; onSave: (book: Book) => void }) {
  const [title, setTitle] = useState(book?.title ?? '')
  const [author, setAuthor] = useState(book?.author ?? '')
  const [category, setCategory] = useState(book?.category ?? 'Novel')
  const [year, setYear] = useState(String(book?.year ?? 2026))
  const [shelf, setShelf] = useState(book?.shelf ?? '')
  const [copies, setCopies] = useState(String(book?.copies ?? 1))
  const [error, setError] = useState('')
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !author.trim() || !shelf.trim()) {
      setError('Judul, penulis, dan lokasi rak wajib diisi.')
      return
    }
    onSave({ id: book?.id ?? 0, title: title.trim(), author: author.trim(), category, year: Number(year), shelf: shelf.trim(), copies: Number(copies) })
  }
  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="data-dialog" role="dialog" aria-modal="true" aria-labelledby="book-dialog-title"><div className="dialog-heading"><div><span className="content-eyebrow">MANAJEMEN KOLEKSI</span><h2 id="book-dialog-title">{book ? 'Edit data buku' : 'Tambah buku baru'}</h2></div><button type="button" onClick={onClose} aria-label="Tutup dialog"><X size={20} /></button></div><form onSubmit={submit} className="dialog-form"><label>Judul buku<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Masukkan judul buku" /></label><label>Penulis<input value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Nama penulis" /></label><div className="dialog-grid"><label>Kategori<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Novel</option><option>Biografi</option><option>Sejarah</option><option>Teknologi</option><option>Pendidikan</option></select></label><label>Tahun terbit<input type="number" value={year} onChange={(event) => setYear(event.target.value)} /></label><label>Lokasi rak<input value={shelf} onChange={(event) => setShelf(event.target.value)} placeholder="A-01" /></label><label>Jumlah eksemplar<input type="number" min="1" value={copies} onChange={(event) => setCopies(event.target.value)} /></label></div>{error && <p className="form-error">{error}</p>}<div className="dialog-actions"><button type="button" className="secondary-action" onClick={onClose}>Batal</button><button type="submit" className="primary-action"><Check size={16} /> Simpan buku</button></div></form></section></div>
}

function CopiesPage({ copies, books, setCopies }: { copies: Copy[]; books: Book[]; setCopies: React.Dispatch<React.SetStateAction<Copy[]>> }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Salinan fisik buku</h2><p>Atur kondisi dan ketersediaan setiap eksemplar.</p></div><span className="section-icon"><BookCopy size={20} /></span></div><PageToolbar count={copies.length} /><div className="table-scroll"><table><thead><tr><th>KODE EKSEMPLAR</th><th>JUDUL BUKU</th><th>KONDISI</th><th>STATUS</th><th>UBAH STATUS</th></tr></thead><tbody>{copies.map((copy) => <tr key={copy.id}><td><strong className="copy-code">{copy.code}</strong></td><td>{books.find((book) => book.id === copy.bookId)?.title ?? 'Buku dihapus'}</td><td>{copy.condition}</td><td><StatusBadge status={copy.status} /></td><td><select className="inline-select" value={copy.status} onChange={(event) => setCopies((current) => current.map((item) => item.id === copy.id ? { ...item, status: event.target.value as Copy['status'] } : item))}><option>Tersedia</option><option>Dipinjam</option><option>Perawatan</option></select></td></tr>)}</tbody></table></div></section>
}

function MembersPage({ members, search, onSearch, onAdd, onStatus }: { members: Member[]; search: string; onSearch: (value: string) => void; onAdd: (member: Omit<Member, 'id' | 'status'>) => void; onStatus: (id: number, status: Member['status']) => void }) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [number, setNumber] = useState('')
  const [type, setType] = useState<Member['type']>('Siswa')
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Direktori anggota</h2><p>Kelola akun siswa, staf, dan anggota eksternal.</p></div><span className="section-icon"><UsersRound size={20} /></span></div><PageToolbar count={members.length} action={() => setAdding(!adding)} actionLabel={adding ? 'Tutup formulir' : 'Tambah anggota'} search={search} onSearch={onSearch} /><div className={`inline-add-form ${adding ? 'visible' : ''}`}><label>Nama<input value={name} onChange={(event) => setName(event.target.value)} /></label><label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Nomor / Kelas<input value={number} onChange={(event) => setNumber(event.target.value)} /></label><label>Jenis<select value={type} onChange={(event) => setType(event.target.value as Member['type'])}><option>Siswa</option><option>Staf</option><option>Eksternal</option></select></label><button type="button" className="primary-action" onClick={() => { if (name.trim() && email.includes('@') && number.trim()) { onAdd({ name: name.trim(), email: email.trim(), number: number.trim(), type }); setName(''); setEmail(''); setNumber(''); setAdding(false) } }}>Simpan anggota</button></div><div className="table-scroll"><table><thead><tr><th>NAMA ANGGOTA</th><th>JENIS</th><th>NO. ANGGOTA / KELAS</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><td><span className="member-cell"><i>{member.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</i><span><strong>{member.name}</strong><small>{member.email}</small></span></span></td><td>{member.type}</td><td>{member.number}</td><td><StatusBadge status={member.status} /></td><td><select className="inline-select" value={member.status} onChange={(event) => onStatus(member.id, event.target.value as Member['status'])}><option>Aktif</option><option>Menunggu</option><option>Ditolak</option></select></td></tr>)}</tbody></table>{members.length === 0 && <EmptyState title="Anggota tidak ditemukan" message="Coba ubah kata pencarian." />}</div></section>
}

function VerificationPage({ members, onStatus }: { members: Member[]; onStatus: (id: number, status: Member['status']) => void }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Pendaftaran menunggu persetujuan</h2><p>Periksa data pendaftar sebelum memberi akses anggota.</p></div><span className="section-icon"><UserCheck size={20} /></span></div><PageToolbar count={members.length} /><div className="verification-list">{members.map((member) => <article className="verification-card" key={member.id}><span className="verification-avatar">{member.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</span><div className="verification-copy"><strong>{member.name}</strong><span>{member.email}</span><small>{member.type} · {member.number}</small></div><StatusBadge status={member.status} /><div className="verification-actions"><button type="button" className="approve-button" onClick={() => onStatus(member.id, 'Aktif')}><Check size={15} /> Setujui</button><button type="button" className="reject-button" onClick={() => onStatus(member.id, 'Ditolak')}><X size={15} /> Tolak</button></div></article>)}{members.length === 0 && <EmptyState title="Semua pendaftaran sudah diproses" message="Pendaftar baru akan tampil di sini." />}</div></section>
}

function RequestsPage({ loans, onStatus }: { loans: Loan[]; onStatus: (id: number, status: Loan['status']) => void }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Permintaan peminjaman</h2><p>Setujui atau tolak permintaan pinjam dari anggota.</p></div><span className="section-icon"><BookCopy size={20} /></span></div><PageToolbar count={loans.length} /><div className="request-list">{loans.map((loan) => <article className="request-card" key={loan.id}><span className="request-book-icon"><BookOpen size={20} /></span><div className="request-main"><strong>{loan.title}</strong><span>{loan.name} · {loan.className}</span><small>Diajukan {loan.date} · Rencana kembali {loan.due}</small></div><div className="request-actions"><button type="button" className="approve-button" onClick={() => onStatus(loan.id, 'Dipinjam')}><Check size={15} /> Setujui</button><button type="button" className="reject-button" onClick={() => onStatus(loan.id, 'Ditolak')}><X size={15} /> Tolak</button></div></article>)}{loans.length === 0 && <EmptyState title="Tidak ada pengajuan baru" message="Permintaan peminjaman baru akan tampil di sini." />}</div></section>
}

function ActiveLoansPage({ loans, onReturn }: { loans: Loan[]; onReturn: (id: number) => void }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Buku yang sedang dipinjam</h2><p>Pantau tanggal pinjam dan batas waktu pengembalian.</p></div><span className="section-icon"><Clock3 size={20} /></span></div><PageToolbar count={loans.length} /><div className="table-scroll"><table><thead><tr><th>PEMINJAM</th><th>JUDUL BUKU</th><th>TANGGAL PINJAM</th><th>JATUH TEMPO</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{loans.map((loan) => <tr key={loan.id}><td><span className="table-person"><strong>{loan.name}</strong><small>{loan.className}</small></span></td><td>{loan.title}</td><td>{loan.date}</td><td>{loan.due}</td><td><StatusBadge status="Dipinjam" /></td><td><button type="button" className="return-action" onClick={() => onReturn(loan.id)}><Undo2 size={15} /> Catat kembali</button></td></tr>)}</tbody></table>{loans.length === 0 && <EmptyState title="Tidak ada peminjaman aktif" message="Peminjaman yang disetujui akan muncul di sini." />}</div></section>
}

function ReturnsPage({ loans }: { loans: Loan[] }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Catatan pengembalian</h2><p>Daftar buku yang sudah dikembalikan dan siap dipinjam kembali.</p></div><span className="section-icon"><Undo2 size={20} /></span></div><PageToolbar count={loans.length} /><div className="table-scroll"><table><thead><tr><th>PEMINJAM</th><th>JUDUL BUKU</th><th>TANGGAL KEMBALI</th><th>STATUS BUKU</th><th>STATUS TRANSAKSI</th></tr></thead><tbody>{loans.map((loan) => <tr key={loan.id}><td>{loan.name}</td><td>{loan.title}</td><td>Baru saja</td><td><StatusBadge status="Tersedia" /></td><td><StatusBadge status="Dikembalikan" /></td></tr>)}</tbody></table>{loans.length === 0 && <EmptyState title="Belum ada pengembalian baru" message="Pengembalian tercatat akan muncul di sini." />}</div></section>
}

function HistoryPage({ transactions }: { transactions: Transaction[] }) {
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Seluruh transaksi</h2><p>Riwayat aktivitas dan pergerakan koleksi perpustakaan.</p></div><span className="section-icon"><Activity size={20} /></span></div><PageToolbar count={transactions.length} /><div className="table-scroll"><table><thead><tr><th>AKTIVITAS</th><th>ANGGOTA</th><th>ITEM</th><th>WAKTU</th><th>STATUS</th></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction.id}><td><strong>{transaction.action}</strong></td><td>{transaction.name}</td><td>{transaction.title}</td><td>{transaction.date}</td><td><StatusBadge status={transaction.status} /></td></tr>)}</tbody></table></div></section>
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
    { title: 'Judul buku', value: books.length, icon: BookOpen },
    { title: 'Eksemplar tercatat', value: copies.length, icon: BookCopy },
    { title: 'Anggota aktif', value: members.filter((member) => member.status === 'Aktif').length, icon: UsersRound },
    { title: 'Peminjaman aktif', value: loans.filter((loan) => loan.status === 'Dipinjam').length, icon: Clock3 },
  ]
  return <div className="reports-page"><section className="panel reports-summary"><div className="section-intro"><div><h2>Ringkasan perpustakaan</h2><p>Rekap data berdasarkan aktivitas frontend saat ini.</p></div><button type="button" className="primary-action" onClick={exportReport}><ArrowDownToLine size={16} /> Unduh CSV</button></div><div className="report-stats">{reportCards.map(({ title, value, icon: Icon }) => <article key={title}><span><Icon size={19} /></span><strong>{value}</strong><small>{title}</small></article>)}</div></section><section className="panel category-report"><div className="panel-heading"><div><h2><FileBarChart size={19} /> Rekap koleksi per kategori</h2><p>Jumlah judul buku berdasarkan kategori.</p></div></div>{Array.from(new Set(books.map((book) => book.category))).map((category) => { const count = books.filter((book) => book.category === category).length; const percent = books.length ? Math.max(12, Math.round(count / books.length * 100)) : 0; return <div className="category-report-row" key={category}><span>{category}</span><div><i style={{ width: `${percent}%` }} /></div><strong>{count} judul</strong></div> })}</section></div>
}

function SearchStatsPage({ searches, query, setQuery }: { searches: SearchLog[]; query: string; setQuery: (value: string) => void }) {
  const filtered = searches.filter((item) => item.term.toLocaleLowerCase('id').includes(query.toLocaleLowerCase('id')))
  const maxCount = Math.max(...searches.map((item) => item.count), 1)
  return <section className="panel data-panel"><div className="section-intro"><div><h2>Kata kunci populer</h2><p>Pahami kebutuhan pengunjung dari pencarian katalog buku.</p></div><span className="section-icon"><Search size={20} /></span></div><PageToolbar count={filtered.length} search={query} onSearch={setQuery} /><div className="search-stat-list">{filtered.map((item, index) => <article key={item.term}><span className="search-rank">{String(index + 1).padStart(2, '0')}</span><span className="search-term"><strong>{item.term}</strong><small>{item.result} hasil ditemukan · {item.date}</small></span><div className="search-bar"><i style={{ width: `${Math.max(14, item.count / maxCount * 100)}%` }} /></div><strong className="search-count">{item.count}<small>pencarian</small></strong></article>)}{filtered.length === 0 && <EmptyState title="Pencarian tidak ditemukan" message="Coba kata kunci lain." />}</div></section>
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLocaleLowerCase('id')
  const tone = normalized.includes('tolak') ? 'danger' : normalized.includes('menunggu') ? 'warning' : normalized.includes('dipinjam') ? 'blue' : normalized.includes('perawatan') ? 'neutral' : 'success'
  return <span className={`status-badge ${tone}`}><i />{status}</span>
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="librarian-empty"><span><Search size={20} /></span><strong>{title}</strong><small>{message}</small></div>
}
