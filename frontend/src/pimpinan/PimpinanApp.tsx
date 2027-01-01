import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  Bell,
  BookCopy,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  Folder,
  Lightbulb,
  LogOut,
  Menu,
  Search,
  Tag,
  Undo2,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './PimpinanApp.css'

type LeaderMenuId =
  | 'dashboard'
  | 'books'
  | 'members'
  | 'loans'
  | 'returns'
  | 'statistics'
  | 'reports'
  | 'trends'
  | 'recommendations'
  | 'profile'

type LeaderMenu = {
  id: LeaderMenuId
  label: string
  icon: LucideIcon
  group: string
}

const leaderMenus: LeaderMenu[] = [
  { id: 'dashboard', label: 'Dashboard', icon: ChartNoAxesCombined, group: 'Menu Utama' },
  { id: 'books', label: 'Data Koleksi Buku', icon: BookOpen, group: 'Monitoring Perpustakaan' },
  { id: 'members', label: 'Data Anggota', icon: UsersRound, group: 'Monitoring Perpustakaan' },
  { id: 'loans', label: 'Monitoring Peminjaman', icon: ChartNoAxesCombined, group: 'Monitoring Perpustakaan' },
  { id: 'returns', label: 'Monitoring Pengembalian', icon: Undo2, group: 'Monitoring Perpustakaan' },
  { id: 'statistics', label: 'Statistik Perpustakaan', icon: BarChart3, group: 'Laporan & Analisis' },
  { id: 'reports', label: 'Laporan Perpustakaan', icon: FileText, group: 'Laporan & Analisis' },
  { id: 'trends', label: 'Tren Pencarian Buku', icon: ChartNoAxesCombined, group: 'Laporan & Analisis' },
  { id: 'recommendations', label: 'Rekomendasi Pengadaan', icon: Lightbulb, group: 'Laporan & Analisis' },
]

const pageTitles: Record<LeaderMenuId, string> = {
  dashboard: 'Dashboard',
  books: 'Data Koleksi Buku',
  members: 'Data Anggota',
  loans: 'Monitoring Peminjaman',
  returns: 'Monitoring Pengembalian',
  statistics: 'Statistik Perpustakaan',
  reports: 'Laporan Perpustakaan',
  trends: 'Tren Pencarian Buku',
  recommendations: 'Rekomendasi Pengadaan',
  profile: 'Profil Saya',
}

const collectionBooks = [
  { title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Fiksi', genre: 'Novel', year: '2018', addedYear: '2026', status: 'Tersedia', cover: 'blue' },
  { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Sastra', genre: 'Novel', year: '2017', addedYear: '2026', status: 'Tersedia', cover: 'rose' },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Pengembangan Diri', genre: 'Motivasi', year: '2020', addedYear: '2026', status: 'Dipinjam', cover: 'navy' },
  { title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Fiksi', genre: 'Novel', year: '2022', addedYear: '2026', status: 'Tersedia', cover: 'cream' },
  { title: 'Filosofi Teras', author: 'Henry Manampiring', category: 'Filsafat', genre: 'Filsafat', year: '2019', addedYear: '2026', status: 'Dipinjam', cover: 'green' },
]

const memberRows = [
  ['Andi Pratama', 'Siswa', 'XII RPL 1', 'Aktif', '12'],
  ['Bunga Lestari', 'Siswa', 'XI IPA 2', 'Aktif', '8'],
  ['Dewi Kartika', 'Staf', 'Guru Bahasa', 'Aktif', '6'],
  ['Rizky Ramadhan', 'Siswa', 'X RPL 1', 'Menunggu', '0'],
  ['Nadia Putri', 'Siswa', 'XI IPS 1', 'Aktif', '14'],
]

const loanRows = [
  ['Andi Pratama', 'Laskar Pelangi', '29 Des 2026', '06 Jan 2027', 'Dipinjam'],
  ['Bunga Lestari', 'Bumi Manusia', '28 Des 2026', '04 Jan 2027', 'Dipinjam'],
  ['Dewi Kartika', 'Atomic Habits', '27 Des 2026', '03 Jan 2027', 'Terlambat'],
  ['Nadia Putri', 'Laut Bercerita', '26 Des 2026', '02 Jan 2027', 'Dipinjam'],
]

const activityRows = [
  { title: 'Peminjaman Buku', detail: 'oleh Anggota: Andi Pratama', date: '31 Des 2026 · 14:20', icon: BookOpen, tone: 'blue' },
  { title: 'Verifikasi Anggota', detail: 'oleh Siti Nurhaliza', date: '31 Des 2026 · 13:45', icon: UsersRound, tone: 'green' },
  { title: 'Pengembalian Buku', detail: 'oleh Anggota: Bunga Lestari', date: '30 Des 2026 · 16:10', icon: Undo2, tone: 'blue' },
]

function getMenu(pathname: string): LeaderMenuId {
  const slug = pathname.split('/')[2] as LeaderMenuId | undefined
  return slug && slug in pageTitles ? slug : 'dashboard'
}

function hasPimpinanSession() {
  try {
    return localStorage.getItem('pustakain-pustakawan-session') === 'signed-in'
      && localStorage.getItem('pustakain-session-role') === 'pimpinan'
  } catch {
    return false
  }
}

export default function PimpinanApp() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarAccountMenuOpen, setSidebarAccountMenuOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [search, setSearch] = useState('')
  const activeMenu = getMenu(location.pathname)
  const signedIn = hasPimpinanSession()

  if (!signedIn) return <Navigate to="/login" replace />

  function goTo(path: string) {
    navigate(path)
    setSidebarOpen(false)
    setSidebarAccountMenuOpen(false)
  }

  function requestSignOut() {
    setSidebarAccountMenuOpen(false)
    setLogoutConfirmOpen(true)
  }

  function signOut() {
    localStorage.removeItem('pustakain-pustakawan-session')
    localStorage.removeItem('pustakain-session-role')
    setLogoutConfirmOpen(false)
    navigate('/login')
  }

  return (
    <div className="leader-shell">
      {sidebarOpen && <button className="leader-scrim" type="button" aria-label="Tutup menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`leader-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <button type="button" className="leader-brand" onClick={() => goTo('/pimpinan/dashboard')}>
          <span className="leader-brand-icon"><BookOpen size={24} /></span>
          <span><strong>Pustaka<span>In</span></strong><small>Tekan, Bicara, Temukan Buku</small></span>
        </button>
        <nav className="leader-nav" aria-label="Menu pimpinan">
          {leaderMenus.map((item, index) => {
            const Icon = item.icon
            const previousGroup = leaderMenus[index - 1]?.group
            return (
              <div key={item.id}>
                {item.group !== previousGroup && <p className="leader-nav-group">{item.group}</p>}
                <button type="button" className={activeMenu === item.id ? 'active' : ''} onClick={() => goTo(`/pimpinan/${item.id}`)}>
                  <Icon size={17} /><span>{item.label}</span>
                </button>
              </div>
            )
          })}
        </nav>
        <div className="leader-sidebar-account-wrap">
          {sidebarAccountMenuOpen && <div className="leader-sidebar-account-menu" role="menu">
            <p>AKUN</p>
            <button type="button" role="menuitem" onClick={() => goTo('/pimpinan/profile')}><UserRound size={17} /> Profil Saya</button>
            <button type="button" role="menuitem" onClick={requestSignOut}><LogOut size={17} /> Keluar</button>
          </div>}
          <button type="button" className="leader-sidebar-account" aria-haspopup="menu" aria-expanded={sidebarAccountMenuOpen} onClick={() => setSidebarAccountMenuOpen((open) => !open)}>
            <span className="leader-avatar">PJ</span><span><strong>Budi Santoso</strong><small>Pimpinan</small></span><ChevronDown size={16} />
          </button>
        </div>
      </aside>

      <main className="leader-main">
        {(activeMenu === 'dashboard' || activeMenu === 'profile')
          ? <header className="leader-topbar">
              <button type="button" className="leader-menu-toggle" aria-label="Buka menu" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
              <label className="leader-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari anggota, buku..." aria-label="Cari anggota atau buku" /><kbd>Ctrl K</kbd></label>
              <div className="leader-topbar-right">
                <button type="button" className="leader-notification" aria-label="Notifikasi"><Bell size={19} /><i /></button>
                <div className="leader-user-button">
                  <span className="leader-avatar">PJ</span><span><strong>Budi Santoso</strong><small>Pimpinan</small></span><ChevronDown size={16} />
                </div>
              </div>
            </header>
          : <header className="leader-menu-only-topbar">
              <button type="button" className="leader-menu-toggle" aria-label="Buka menu" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
            </header>}

        <div className="leader-content">
          {activeMenu === 'dashboard'
            ? <Dashboard />
            : <MonitoringPage menu={activeMenu} search={search} />}
        </div>
      </main>
      {logoutConfirmOpen && <div className="leader-logout-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutConfirmOpen(false) }}>
        <section className="leader-logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="leader-logout-title" aria-describedby="leader-logout-description">
          <span className="leader-logout-dialog-icon"><AlertTriangle size={22} /></span>
          <h2 id="leader-logout-title">Konfirmasi Keluar</h2>
          <p id="leader-logout-description">Apakah Anda yakin ingin keluar dari akun pimpinan?</p>
          <div><button type="button" className="leader-logout-cancel" onClick={() => setLogoutConfirmOpen(false)}>Batal</button><button type="button" className="leader-logout-confirm" onClick={signOut}><LogOut size={15} /> Ya, Keluar</button></div>
        </section>
      </div>}
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const stats = [
    { title: 'Total Buku', value: '12.480', change: '+2%', icon: BookOpen, tone: 'blue' },
    { title: 'Total Anggota', value: '876', change: '+1%', icon: UsersRound, tone: 'purple' },
    { title: 'Peminjaman Bulan Ini', value: '342', change: '+5%', icon: CalendarDays, tone: 'green' },
    { title: 'Pengembalian Bulan Ini', value: '328', change: '+3%', icon: Undo2, tone: 'orange' },
  ]

  return (
    <>
      <section className="leader-welcome">
        <div><h1>Selamat Datang,<br />Budi Santoso <span>✦</span></h1><p>Pantau dan kelola perpustakaan dengan mudah.</p></div>
        <div className="leader-library-art" aria-hidden="true"><div className="leader-tree tree-one" /><div className="leader-tree tree-two" /><div className="leader-building"><b>PERPUSTAKAAN</b><i /><i /><i /><i /><span /></div></div>
      </section>

      <section className="leader-stat-grid">
        {stats.map(({ title, value, change, icon: Icon, tone }) => (
          <article className={`leader-stat-card ${tone}`} key={title}>
            <span className={`leader-stat-icon ${tone}`}><Icon size={21} /></span>
            <div><span>{title}</span><strong>{value}</strong><small>↑ {change}</small></div>
            <span className={`leader-stat-spark ${tone}`} />
          </article>
        ))}
      </section>

      <div className="leader-dashboard-grid">
        <section className="leader-card leader-chart-card">
          <div className="leader-card-heading"><h2><BarChart3 size={20} /> Ringkasan Perpustakaan</h2><button type="button" className="leader-range">7 Hari Terakhir <ChevronDown size={14} /></button></div>
          <div className="leader-chart-legend"><span><i className="blue-dot" /> Peminjaman</span><span><i className="purple-dot" /> Pengembalian</span></div>
          <Chart />
        </section>
        <section className="leader-card leader-activity-card">
          <div className="leader-card-heading"><h2><span className="leader-star">★</span> Aktivitas Terbaru</h2><button type="button" onClick={() => navigate('/pimpinan/reports')}>Lihat Semua <ArrowRight size={14} /></button></div>
          <ActivityList />
        </section>
      </div>

      <section className="leader-banner"><span className="leader-banner-icon">◖</span><div><strong>Perpustakaan yang lebih maju, bersama kita!</strong><p>Terus dukung literasi dan akses ilmu pengetahuan untuk semua.</p></div><div className="leader-banner-books" aria-hidden="true"><i /><i /><i /></div></section>
    </>
  )
}

function Chart() {
  return (
    <div className="leader-chart-wrap">
      <svg className="leader-chart" viewBox="0 0 640 230" role="img" aria-label="Grafik peminjaman dan pengembalian selama tujuh hari">
        <defs>
          <linearGradient id="leader-blue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#438cff" stopOpacity=".2" /><stop offset="1" stopColor="#438cff" stopOpacity=".01" /></linearGradient>
          <linearGradient id="leader-purple-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a969e7" stopOpacity=".13" /><stop offset="1" stopColor="#a969e7" stopOpacity=".01" /></linearGradient>
        </defs>
        {[20, 67, 114, 161, 208].map((y, index) => <g key={y}><line x1="44" x2="630" y1={y} y2={y} /><text x="0" y={y + 4}>{400 - index * 100}</text></g>)}
        <path className="leader-chart-area blue-area" d="M48 137 L145 95 L244 108 L343 82 L442 103 L540 88 L620 72 L620 208 L48 208 Z" />
        <path className="leader-chart-area purple-area" d="M48 163 L145 128 L244 145 L343 115 L442 132 L540 119 L620 106 L620 208 L48 208 Z" />
        <path className="leader-chart-line blue-line" d="M48 137 L145 95 L244 108 L343 82 L442 103 L540 88 L620 72" />
        <path className="leader-chart-line purple-line" d="M48 163 L145 128 L244 145 L343 115 L442 132 L540 119 L620 106" />
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day, i) => <text className="leader-chart-day" key={day} x={48 + i * 95} y="226">{day}</text>)}
        {[137, 95, 108, 82, 103, 88, 72].map((y, i) => <circle className="leader-chart-point blue-point" key={`b${i}`} cx={48 + i * 95} cy={y} r="4" />)}
        {[163, 128, 145, 115, 132, 119, 106].map((y, i) => <circle className="leader-chart-point purple-point" key={`p${i}`} cx={48 + i * 95} cy={y} r="4" />)}
      </svg>
    </div>
  )
}

function ActivityList() {
  return <div className="leader-activity-list">{activityRows.map(({ title, detail, date, icon: Icon, tone }) => <article key={title}><span className={`leader-activity-icon ${tone}`}><Icon size={17} /></span><div><strong>{title}</strong><small>{detail}</small></div><time>{date}</time></article>)}</div>
}

function MonitoringPage({ menu, search }: { menu: LeaderMenuId; search: string }) {
  const title = pageTitles[menu]
  if (menu === 'profile') {
    return <section className="leader-card leader-profile-page"><span className="leader-profile-avatar">BS</span><div><h1>Budi Santoso</h1><p>Pimpinan · PUST-001</p><span>pimpinan@gmail.com</span></div></section>
  }

  if (menu === 'statistics') {
    return <><PageHeading title={title} subtitle="Grafik aktivitas dan ringkasan perpustakaan." /><section className="leader-card leader-report-chart"><div className="leader-card-heading"><h2><BarChart3 size={20} /> Peminjaman & Pengembalian</h2><button type="button" className="leader-range">7 Hari Terakhir <ChevronDown size={14} /></button></div><div className="leader-chart-legend"><span><i className="blue-dot" /> Peminjaman</span><span><i className="purple-dot" /> Pengembalian</span></div><Chart /></section></>
  }

  if (menu === 'reports') {
    return <><PageHeading title={title} subtitle="Lihat dan unduh laporan aktivitas perpustakaan." /><div className="leader-report-grid">{['Laporan Koleksi Buku', 'Laporan Keanggotaan', 'Laporan Peminjaman', 'Laporan Pengembalian'].map((report, index) => <article className="leader-card leader-report-tile" key={report}><span><FileText size={21} /></span><div><strong>{report}</strong><small>Periode: Bulan ini · Desember 2026</small></div><button type="button" aria-label={`Unduh ${report}`} onClick={() => window.print()}><ArrowDownToLine size={17} /></button><b>{[12480, 876, 342, 328][index].toLocaleString('id')} data</b></article>)}</div></>
  }

  if (menu === 'trends') {
    const trends = [['Novel remaja', 92], ['Pengembangan diri', 76], ['Sejarah Indonesia', 65], ['Teknologi & komputer', 48], ['Sains populer', 36]]
    return <><PageHeading title={title} subtitle="Topik dan buku yang paling sering dicari anggota." /><section className="leader-card leader-trends-card">{trends.map(([label, percent], index) => <article key={label}><span>{index + 1}</span><strong>{label}</strong><i><b style={{ width: `${percent}%` }} /></i><small>{Math.round(Number(percent) * 2.4)} pencarian</small></article>)}</section></>
  }

  if (menu === 'recommendations') {
    return <><PageHeading title={title} subtitle="Usulan koleksi berdasarkan tren pencarian dan aktivitas anggota." /><section className="leader-card leader-recommendations"><article><span><Lightbulb size={20} /></span><div><strong>Perkuat koleksi novel remaja</strong><p>Minat pencarian meningkat 24% bulan ini, sementara koleksi tersedia masih terbatas.</p><small>Prioritas tinggi · 18 judul disarankan</small></div></article><article><span><BookCopy size={20} /></span><div><strong>Tambah buku pengembangan diri</strong><p>Topik ini termasuk tiga kategori paling banyak dicari oleh anggota.</p><small>Prioritas sedang · 12 judul disarankan</small></div></article><article><span><Activity size={20} /></span><div><strong>Perbarui koleksi teknologi</strong><p>Beberapa judul populer sudah terbit edisi terbaru.</p><small>Prioritas sedang · 8 judul disarankan</small></div></article></section></>
  }

  if (menu === 'books') {
    return <LeaderBooksPage search={search} />
  }
  if (menu === 'members') {
    return <PageTable title={title} subtitle="Ringkasan anggota perpustakaan berdasarkan jenis dan status." headers={['Nama Anggota', 'Jenis', 'Kelas / Peran', 'Status', 'Peminjaman']} rows={memberRows} search={search} />
  }
  if (menu === 'loans') {
    return <PageTable title={title} subtitle="Pantau status peminjaman dan jatuh tempo buku." headers={['Peminjam', 'Judul Buku', 'Tanggal Pinjam', 'Jatuh Tempo', 'Status']} rows={loanRows} search={search} />
  }
  if (menu === 'returns') {
    const returnRows = [
      ['Bunga Lestari', 'Bumi Manusia', '30 Des 2026', 'Tepat waktu'],
      ['Andi Pratama', 'Laskar Pelangi', '29 Des 2026', 'Terlambat 2 hari'],
      ['Nadia Putri', 'Laut Bercerita', '28 Des 2026', 'Tepat waktu'],
      ['Dewi Kartika', 'Atomic Habits', '27 Des 2026', 'Terlambat 1 hari'],
    ]
    return <PageTable title={title} subtitle="Pantau pengembalian buku dan keterlambatan." headers={['Anggota', 'Judul Buku', 'Tanggal Kembali', 'Keterangan']} rows={returnRows} search={search} />
  }

  return <><PageHeading title={title} subtitle="Ringkasan informasi perpustakaan." /><section className="leader-card leader-empty-state"><BookOpen size={28} /><p>Pilih menu di sidebar untuk melihat informasi.</p></section></>
}

function LeaderBooksPage({ search: globalSearch }: { search: string }) {
  const [year, setYear] = useState('2026')
  const [category, setCategory] = useState('Semua Kategori')
  const [genre, setGenre] = useState('Semua Genre')
  const [query, setQuery] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [detailBook, setDetailBook] = useState<(typeof collectionBooks)[number] | null>(null)
  const categories = Array.from(new Set(collectionBooks.map((book) => book.category)))
  const genres = Array.from(new Set(collectionBooks.map((book) => book.genre)))
  const normalizedSearch = `${query} ${globalSearch}`.trim().toLocaleLowerCase('id')
  const filteredBooks = collectionBooks.filter((book) => (
    (year === 'Semua Tahun' || book.addedYear === year)
    && (category === 'Semua Kategori' || book.category === category)
    && (genre === 'Semua Genre' || book.genre === genre)
    && `${book.title} ${book.author} ${book.category} ${book.genre}`.toLocaleLowerCase('id').includes(normalizedSearch)
  ))

  function exportReport() {
    const headings = ['Judul Buku', 'Penulis', 'Kategori', 'Genre', 'Tahun Terbit', 'Status']
    const rows = filteredBooks.map((book) => [book.title, book.author, book.category, book.genre, book.year, book.status])
    const csv = [headings, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
      .join('\r\n')
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'laporan-koleksi-buku.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="leader-books-page">
      <section className="leader-books-hero">
        <div className="leader-books-title">
          <span><BookOpen size={30} /></span>
          <div><h1>Data Koleksi Buku</h1><p>Pantau informasi koleksi buku di perpustakaan.</p></div>
        </div>
        <div className="leader-books-art" aria-hidden="true">
          <span className="leader-books-plant plant-left" />
          <span className="leader-books-plant plant-right" />
          <span className="leader-books-stack"><i /><i /><i /></span>
        </div>
      </section>

      <section className="leader-collection-stats">
        <article className="blue"><span><BookOpen size={23} /></span><div><small>Total Buku</small><strong>12.480</strong><em>↑ +2%</em></div><i /></article>
        <article className="purple"><span><Folder size={23} /></span><div><small>Kategori Buku</small><strong>28</strong><em>↑ +1%</em></div><i /></article>
        <article className="green"><span><Tag size={23} /></span><div><small>Genre Buku</small><strong>45</strong><em>↑ +3%</em></div><i /></article>
        <article className="orange"><span><CalendarDays size={23} /></span><div><small>Ditambahkan Bulan Ini</small><strong>120</strong><em>↑ +5%</em></div><i /></article>
      </section>

      <section className="leader-books-filters" aria-label="Filter koleksi buku">
        <label className="leader-books-select year"><CalendarDays size={16} /><span>Tahun</span><select value={year} onChange={(event) => setYear(event.target.value)}><option>2026</option><option>2025</option><option>2024</option><option>Semua Tahun</option></select><ChevronDown size={14} /></label>
        <label className="leader-books-select"><span className="filter-grid-icon">▦</span><span>Kategori</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>Semua Kategori</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
        <label className="leader-books-select"><Tag size={16} /><span>Genre</span><select value={genre} onChange={(event) => setGenre(event.target.value)}><option>Semua Genre</option>{genres.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label>
        <label className="leader-books-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari buku..." aria-label="Cari buku" /></label>
        <button type="button" className="leader-books-detail-toggle" onClick={() => setSummaryOpen((open) => !open)}><BarChart3 size={16} /> Lihat Detail</button>
      </section>

      {summaryOpen && <section className="leader-books-summary"><strong>Ringkasan koleksi</strong><span>{filteredBooks.length} buku cocok dengan filter saat ini.</span><span>Jumlah judul terdaftar: 12.480</span></section>}

      <section className="leader-card leader-collection-table-card">
        <div className="leader-collection-heading"><h2><BookOpen size={21} /> Daftar Koleksi Buku</h2><button type="button" onClick={exportReport}><ArrowDownToLine size={15} /> Export Laporan <ChevronDown size={14} /></button></div>
        <div className="leader-collection-table-scroll">
          <table className="leader-collection-table">
            <thead><tr><th>Judul Buku</th><th>Penulis</th><th>Kategori</th><th>Tahun Terbit</th><th>Status</th><th><span className="leader-visually-hidden">Aksi</span></th></tr></thead>
            <tbody>{filteredBooks.map((book) => <tr key={book.title}>
              <td><span className="leader-book-title-cell"><i className={`leader-book-cover ${book.cover}`}><BookOpen size={17} /></i><strong>{book.title}</strong></span></td>
              <td>{book.author}</td>
              <td><span className={`leader-book-category ${book.cover}`}>{book.category}</span></td>
              <td>{book.year}</td>
              <td><span className={`leader-book-status ${book.status === 'Tersedia' ? 'available' : 'borrowed'}`}><i />{book.status}</span></td>
              <td><button type="button" className="leader-book-detail-button" onClick={() => setDetailBook(book)}><Eye size={15} /> Detail</button></td>
            </tr>)}
              {!filteredBooks.length && <tr><td className="leader-no-results" colSpan={6}>Tidak ada buku yang sesuai dengan filter.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="leader-collection-footer">
          <span>Menampilkan 1–{filteredBooks.length} dari 12.480 buku</span>
          <div aria-label="Halaman daftar buku">
            <button type="button" disabled aria-label="Halaman sebelumnya"><ChevronLeft size={16} /></button>
            <button type="button" className="active" aria-current="page">1</button>
            <button type="button" disabled>2</button><button type="button" disabled>3</button><span>…</span>
            <button type="button" disabled>2.496</button><button type="button" disabled aria-label="Halaman berikutnya"><ChevronRight size={16} /></button>
          </div>
        </div>
      </section>

      {detailBook && <div className="leader-book-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailBook(null) }}>
        <section className="leader-book-detail-modal" role="dialog" aria-modal="true" aria-labelledby="leader-book-modal-title">
          <button type="button" aria-label="Tutup detail" className="leader-book-modal-close" onClick={() => setDetailBook(null)}><X size={18} /></button>
          <i className={`leader-book-modal-cover ${detailBook.cover}`}><BookOpen size={32} /></i>
          <span className={`leader-book-category ${detailBook.cover}`}>{detailBook.category}</span>
          <h2 id="leader-book-modal-title">{detailBook.title}</h2><p>oleh {detailBook.author}</p>
          <dl><div><dt>Genre</dt><dd>{detailBook.genre}</dd></div><div><dt>Tahun Terbit</dt><dd>{detailBook.year}</dd></div><div><dt>Status</dt><dd>{detailBook.status}</dd></div></dl>
        </section>
      </div>}
    </div>
  )
}

function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="leader-page-heading"><span>RUANG KERJA PIMPINAN</span><h1>{title}</h1><p>{subtitle}</p></div>
}

function PageTable({ title, subtitle, headers, rows, search }: { title: string; subtitle: string; headers: string[]; rows: string[][]; search: string }) {
  const filteredRows = rows.filter((row) => row.join(' ').toLocaleLowerCase('id').includes(search.toLocaleLowerCase('id')))
  return (
    <>
      <PageHeading title={title} subtitle={subtitle} />
      <section className="leader-card leader-table-card">
        <div className="leader-table-toolbar"><span>{filteredRows.length} data ditampilkan</span><span><Clock3 size={14} /> Data terkini</span></div>
        <div className="leader-table-scroll"><table><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>
          {filteredRows.map((row) => <tr key={row.join('-')}>{row.map((cell, index) => {
            const isStatus = ['aktif', 'menunggu', 'dipinjam', 'terlambat', 'terlambat 1 hari', 'terlambat 2 hari', 'tersedia', 'tepat waktu'].includes(cell.toLocaleLowerCase('id'))
            return <td key={`${cell}-${index}`}>{isStatus ? <span className={`leader-status ${cell.toLocaleLowerCase('id').replaceAll(' ', '-')}`}>{cell}</span> : cell}</td>
          })}</tr>)}
          {!filteredRows.length && <tr><td className="leader-no-results" colSpan={headers.length}>Data tidak ditemukan.</td></tr>}
        </tbody></table></div>
      </section>
    </>
  )
}
