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
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Eye,
  FileText,
  Folder,
  GraduationCap,
  Lightbulb,
  LogOut,
  Menu,
  RotateCcw,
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
  | 'evaluation'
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
  { id: 'evaluation', label: 'Evaluasi Kinerja', icon: ClipboardCheck, group: 'Evaluasi' },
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
  evaluation: 'Evaluasi Kinerja',
  profile: 'Profil Saya',
}

const collectionBooks = [
  { id: 'laskar-pelangi', title: 'Laskar Pelangi', author: 'Andrea Hirata', category: 'Fiksi', genre: 'Novel', year: '2018', addedYear: '2026', status: 'Tersedia', cover: 'blue', publisher: 'Bentang Pustaka', isbn: '978-602-291-089-7', shelf: 'Rak A1', copies: 5, availableCopies: 5, description: 'Kisah tentang persahabatan, semangat belajar, dan perjuangan anak-anak Belitung dalam meraih cita-cita.' },
  { id: 'bumi-manusia', title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Sastra', genre: 'Novel', year: '2017', addedYear: '2026', status: 'Tersedia', cover: 'rose', publisher: 'Lentera Dipantara', isbn: '978-979-97312-3-4', shelf: 'Rak B2', copies: 5, availableCopies: 5, description: 'Novel tentang kehidupan, pendidikan, dan perubahan sosial di masa kolonial.' },
  { id: 'atomic-habits', title: 'Atomic Habits', author: 'James Clear', category: 'Pengembangan Diri', genre: 'Motivasi', year: '2020', addedYear: '2026', status: 'Dipinjam', cover: 'navy', publisher: 'Gramedia Pustaka Utama', isbn: '978-602-06-3317-6', shelf: 'Rak C1', copies: 5, availableCopies: 4, description: 'Panduan praktis untuk membangun kebiasaan baik melalui perubahan kecil yang konsisten.' },
  { id: 'laut-bercerita', title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Fiksi', genre: 'Novel', year: '2022', addedYear: '2026', status: 'Tersedia', cover: 'cream', publisher: 'Kepustakaan Populer Gramedia', isbn: '978-602-424-694-1', shelf: 'Rak A3', copies: 5, availableCopies: 5, description: 'Kisah keluarga dan persahabatan yang berlatar perjalanan sejarah Indonesia.' },
  { id: 'filosofi-teras', title: 'Filosofi Teras', author: 'Henry Manampiring', category: 'Filsafat', genre: 'Filsafat', year: '2019', addedYear: '2026', status: 'Dipinjam', cover: 'green', publisher: 'Penerbit Buku Kompas', isbn: '978-602-412-518-6', shelf: 'Rak D1', copies: 5, availableCopies: 4, description: 'Pengantar filsafat Stoisisme dan penerapannya untuk menghadapi keseharian dengan lebih tenang.' },
]

type MemberRecord = {
  name: string
  email: string
  number: string
  type: string
  className: string
  status: string
  registered: string
}

const memberRows: MemberRecord[] = [
  { name: 'Budi Santoso', email: 'budi.santoso@sekolah.sch.id', number: 'AGT-2025-001', type: 'Siswa', className: 'XII RPL 2', status: 'Disetujui', registered: '01 September 2025' },
  { name: 'Siti Aisyah', email: 'siti.aisyah@sekolah.sch.id', number: 'AGT-2025-002', type: 'Siswa', className: 'X RPL 1', status: 'Disetujui', registered: '15 September 2025' },
  { name: 'Dewi Kartika', email: 'dewi.kartika@sekolah.sch.id', number: 'STF-2025-003', type: 'Staf', className: 'Guru Bahasa', status: 'Aktif', registered: '20 Agustus 2025' },
  { name: 'Rizky Ramadhan', email: 'rizky.ramadhan@sekolah.sch.id', number: 'AGT-2025-004', type: 'Siswa', className: 'X RPL 1', status: 'Menunggu', registered: '10 Oktober 2025' },
  { name: 'Nadia Putri', email: 'nadia.putri@sekolah.sch.id', number: 'AGT-2025-005', type: 'Siswa', className: 'XI IPS 1', status: 'Aktif', registered: '05 Oktober 2025' },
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

type DashboardRange = 'week' | 'month' | 'half-year' | 'year'

const chartData: Record<DashboardRange, { labels: string[]; loans: number[]; returns: number[] }> = {
  week: {
    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    loans: [170, 260, 230, 285, 245, 275, 310],
    returns: [110, 175, 145, 205, 170, 190, 220],
  },
  month: {
    labels: ['1–5', '6–12', '13–19', '20–26', '27–31'],
    loans: [190, 270, 230, 315, 285],
    returns: [135, 205, 175, 245, 225],
  },
  'half-year': {
    labels: ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    loans: [220, 260, 245, 310, 285, 340],
    returns: [150, 195, 175, 235, 210, 265],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    loans: [180, 215, 205, 245, 235, 270, 250, 295, 280, 320, 300, 350],
    returns: [115, 145, 135, 175, 165, 205, 185, 225, 210, 250, 235, 275],
  },
}

function isDashboardRange(value: string): value is DashboardRange {
  return value === 'week' || value === 'month' || value === 'half-year' || value === 'year'
}

function getMenu(pathname: string): LeaderMenuId {
  if (pathname === '/pimpinan/member-statistics') return 'members'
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
  const [range, setRange] = useState<DashboardRange>('week')
  const [rangeOpen, setRangeOpen] = useState(false)
  const selectedRange = [
    { value: 'week', label: '7 Hari' },
    { value: 'month', label: '1 Bulan' },
    { value: 'half-year', label: '6 Bulan' },
    { value: 'year', label: '1 Tahun' },
  ].find((option) => option.value === range)
  const stats = [
    { title: 'Total Buku', value: '12.480', change: '+2%', icon: BookOpen, tone: 'blue' },
    { title: 'Total Anggota', value: '876', change: '+1%', icon: UsersRound, tone: 'purple' },
    { title: 'Peminjaman Bulan Ini', value: '342', change: '+5%', icon: CalendarDays, tone: 'green' },
    { title: 'Pengembalian Bulan Ini', value: '328', change: '+3%', icon: Undo2, tone: 'orange' },
  ]

  return (
    <>
      <section className="leader-welcome">
        <div className="leader-welcome-card"><h1>Selamat Datang,<br />Budi Santoso <span>✦</span></h1><p>Pantau dan kelola perpustakaan dengan mudah.</p></div>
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
          <div className="leader-card-heading"><h2><BarChart3 size={20} /> Ringkasan Perpustakaan</h2>
            <div className={`leader-range-dropdown ${rangeOpen ? 'is-open' : ''}`} onBlur={(event) => {
              const nextTarget = event.relatedTarget
              if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setRangeOpen(false)
            }} onKeyDown={(event) => { if (event.key === 'Escape') setRangeOpen(false) }}>
              <button type="button" className="leader-range-trigger" aria-label={`Periode ringkasan perpustakaan, saat ini ${selectedRange?.label ?? '7 Hari'}`} aria-haspopup="listbox" aria-expanded={rangeOpen} aria-controls="leader-chart-range-options" onClick={() => setRangeOpen((open) => !open)}>
                <CalendarDays size={18} /><span>{selectedRange?.label ?? '7 Hari'}</span><ChevronDown size={16} className={rangeOpen ? 'is-rotated' : ''} />
              </button>
              {rangeOpen && <div className="leader-range-options" id="leader-chart-range-options" role="listbox" aria-label="Pilih periode grafik">
                {[
                  { value: 'week', label: '7 Hari' },
                  { value: 'month', label: '1 Bulan' },
                  { value: 'half-year', label: '6 Bulan' },
                  { value: 'year', label: '1 Tahun' },
                ].map((option) => <button type="button" role="option" aria-selected={range === option.value} className={range === option.value ? 'selected' : ''} key={option.value} onClick={() => {
                  if (isDashboardRange(option.value)) setRange(option.value)
                  setRangeOpen(false)
                }}><CalendarDays size={17} /><span>{option.label}</span></button>)}
              </div>}
            </div>
          </div>
          <div className="leader-chart-legend"><span><i className="blue-dot" /> Peminjaman</span><span><i className="purple-dot" /> Pengembalian</span></div>
          <Chart range={range} />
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

function Chart({ range }: { range: DashboardRange }) {
  const series = chartData[range]
  const rangeLabel = { week: '7 hari', month: '1 bulan', 'half-year': '6 bulan', year: '1 tahun' }[range]
  const getX = (index: number) => 48 + index * (572 / (series.labels.length - 1))
  const getY = (value: number) => 208 - value * (188 / 400)
  const getLinePath = (values: number[]) => values.map((value, index) => `${index === 0 ? 'M' : 'L'}${getX(index)} ${getY(value)}`).join(' ')
  const getAreaPath = (values: number[]) => `${getLinePath(values)} L${getX(values.length - 1)} 208 L48 208 Z`

  return (
    <div className="leader-chart-wrap">
      <svg className="leader-chart" viewBox="0 0 640 230" role="img" aria-label={`Grafik peminjaman dan pengembalian selama ${rangeLabel}`}>
        <defs>
          <linearGradient id="leader-blue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#438cff" stopOpacity=".2" /><stop offset="1" stopColor="#438cff" stopOpacity=".01" /></linearGradient>
          <linearGradient id="leader-purple-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a969e7" stopOpacity=".13" /><stop offset="1" stopColor="#a969e7" stopOpacity=".01" /></linearGradient>
        </defs>
        {[20, 67, 114, 161, 208].map((y, index) => <g key={y}><line x1="44" x2="630" y1={y} y2={y} /><text x="0" y={y + 4}>{400 - index * 100}</text></g>)}
        <path className="leader-chart-area blue-area" d={getAreaPath(series.loans)} />
        <path className="leader-chart-area purple-area" d={getAreaPath(series.returns)} />
        <path className="leader-chart-line blue-line" d={getLinePath(series.loans)} />
        <path className="leader-chart-line purple-line" d={getLinePath(series.returns)} />
        {series.labels.map((label, index) => <text className="leader-chart-day" key={label} x={getX(index)} y="226">{label}</text>)}
        {series.loans.map((value, index) => <circle className="leader-chart-point blue-point" key={`b${index}`} cx={getX(index)} cy={getY(value)} r="4" />)}
        {series.returns.map((value, index) => <circle className="leader-chart-point purple-point" key={`p${index}`} cx={getX(index)} cy={getY(value)} r="4" />)}
      </svg>
    </div>
  )
}

function ActivityList() {
  return <div className="leader-activity-list">{activityRows.map(({ title, detail, date, icon: Icon, tone }) => <article key={title}><span className={`leader-activity-icon ${tone}`}><Icon size={17} /></span><div><strong>{title}</strong><small>{detail}</small></div><time>{date}</time></article>)}</div>
}

function MonitoringPage({ menu, search }: { menu: LeaderMenuId; search: string }) {
  const location = useLocation()
  const title = pageTitles[menu]
  if (location.pathname === '/pimpinan/member-statistics') return <LeaderMemberStatisticsPage />

  if (menu === 'profile') {
    return <section className="leader-card leader-profile-page"><span className="leader-profile-avatar">BS</span><div><h1>Budi Santoso</h1><p>Pimpinan · PUST-001</p><span>pimpinan@gmail.com</span></div></section>
  }

  if (menu === 'statistics') {
    return <><PageHeading title={title} subtitle="Grafik aktivitas dan ringkasan perpustakaan." /><section className="leader-card leader-report-chart"><div className="leader-card-heading"><h2><BarChart3 size={20} /> Peminjaman & Pengembalian</h2><button type="button" className="leader-range">7 Hari Terakhir <ChevronDown size={14} /></button></div><div className="leader-chart-legend"><span><i className="blue-dot" /> Peminjaman</span><span><i className="purple-dot" /> Pengembalian</span></div><Chart range="week" /></section></>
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

  if (menu === 'evaluation') return <LeaderEvaluationPage />

  if (menu === 'books') {
    return <LeaderBooksPage search={search} />
  }
  if (menu === 'members') {
    return <LeaderMembersPage search={search} />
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

function LeaderMembersPage({ search: globalSearch }: { search: string }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [memberType, setMemberType] = useState('Semua Jenis')
  const [status, setStatus] = useState('Semua Status')
  const [selectedMember, setSelectedMember] = useState<MemberRecord | null>(null)
  const search = `${query} ${globalSearch}`.trim().toLocaleLowerCase('id')
  const filteredMembers = memberRows.filter((member) => (
    (memberType === 'Semua Jenis' || member.type === memberType)
    && (status === 'Semua Status' || member.status === status)
    && `${member.name} ${member.email} ${member.number} ${member.type} ${member.className} ${member.status}`.toLocaleLowerCase('id').includes(search)
  ))

  function resetFilters() {
    setQuery('')
    setMemberType('Semua Jenis')
    setStatus('Semua Status')
  }

  return (
    <div className="leader-members-page">
      <PageHeading title="Data Anggota" subtitle="Pantau data anggota perpustakaan secara keseluruhan." />

      <section className="leader-member-stats" id="leader-member-stats" aria-label="Statistik anggota">
        <article className="leader-member-stat-card blue"><span><UsersRound size={23} /></span><div><small>Total Anggota</small><strong>248</strong><em>↑ 5% dari bulan lalu</em></div><i><UsersRound size={72} /></i></article>
        <article className="leader-member-stat-card purple"><span><GraduationCap size={24} /></span><div><small>Siswa</small><strong>200</strong><em>↑ 4% dari bulan lalu</em></div><i><GraduationCap size={74} /></i></article>
        <article className="leader-member-stat-card green"><span><BriefcaseBusiness size={22} /></span><div><small>Staf &amp; Eksternal</small><strong>48</strong><em>↑ 2% dari bulan lalu</em></div><i><BriefcaseBusiness size={72} /></i></article>
      </section>

      <section className="leader-card leader-member-filters" aria-label="Filter anggota">
        <label className="leader-member-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, email, atau nomor anggota..." aria-label="Cari anggota" /></label>
        <LeaderBooksFilter id="member-type-filter" label="Jenis" icon={UsersRound} value={memberType} options={['Semua Jenis', 'Siswa', 'Staf', 'Eksternal']} onChange={setMemberType} className="member-type-filter" />
        <LeaderBooksFilter id="member-status-filter" label="Status" icon={CheckCircle2} value={status} options={['Semua Status', 'Disetujui', 'Aktif', 'Menunggu']} onChange={setStatus} className="member-status-filter" />
        <div className="leader-member-filter-actions">
          <button type="button" className="leader-member-reset" onClick={resetFilters}><RotateCcw size={15} /> Reset</button>
          <button type="button" className="leader-member-stat-link" onClick={() => navigate('/pimpinan/member-statistics')}><BarChart3 size={16} /> Lihat Statistik</button>
        </div>
      </section>

      <section className="leader-card leader-member-table-card">
        <div className="leader-member-table-heading"><h2><UsersRound size={20} /> Daftar Anggota Perpustakaan</h2><span><Activity size={13} /> Monitoring Data</span></div>
        <div className="leader-member-table-scroll">
          <table className="leader-member-table">
            <thead><tr><th>No</th><th>Nama Anggota</th><th>Jenis</th><th>No. Anggota / Kelas</th><th>Status</th><th>Tanggal Daftar</th><th>Aksi</th></tr></thead>
            <tbody>
              {filteredMembers.map((member, index) => <tr key={member.number}>
                <td>{index + 1}</td>
                <td><div className="leader-member-name-cell"><span>{member.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div><strong>{member.name}</strong><small>{member.email}</small></div></div></td>
                <td><span className={`leader-member-type ${member.type.toLocaleLowerCase('id')}`}>{member.type}</span></td>
                <td><strong className="leader-member-number">{member.number}</strong><small className="leader-member-class">{member.className}</small></td>
                <td><span className={`leader-member-status ${member.status === 'Disetujui' ? 'approved' : member.status === 'Aktif' ? 'active' : 'pending'}`}><i />{member.status}</span></td>
                <td>{member.registered}</td>
                <td><button type="button" className="leader-member-detail-button" onClick={() => setSelectedMember(member)}><Eye size={15} /> Detail</button></td>
              </tr>)}
              {!filteredMembers.length && <tr><td className="leader-no-results" colSpan={7}>Anggota tidak ditemukan. Coba ubah pencarian atau filter.</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="leader-member-table-footer"><span>Menampilkan {filteredMembers.length ? `1–${filteredMembers.length}` : '0'} dari {filteredMembers.length === memberRows.length ? '248' : filteredMembers.length} data</span><nav aria-label="Halaman daftar anggota"><button type="button" aria-label="Halaman sebelumnya" disabled><ChevronLeft size={16} /></button><button type="button" className="active" aria-current="page">1</button><button type="button" disabled>2</button><button type="button" disabled>3</button><span>…</span><button type="button" disabled>50</button><button type="button" aria-label="Halaman berikutnya" disabled><ChevronRight size={16} /></button></nav></footer>
      </section>

      {selectedMember && <div className="leader-member-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedMember(null) }}>
        <section className="leader-member-detail-modal" role="dialog" aria-modal="true" aria-labelledby="leader-member-modal-title">
          <button type="button" className="leader-member-modal-close" aria-label="Tutup detail anggota" onClick={() => setSelectedMember(null)}><X size={18} /></button>
          <header className="leader-member-modal-header">
            <span className="leader-member-modal-avatar">{selectedMember.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
            <div><h2 id="leader-member-modal-title">{selectedMember.name}</h2><p>Anggota Perpustakaan · {selectedMember.type}</p><span className={`leader-member-status ${selectedMember.status === 'Disetujui' ? 'approved' : selectedMember.status === 'Aktif' ? 'active' : 'pending'}`}><i />{selectedMember.status}</span></div>
          </header>
          <div className="leader-member-detail-table">
            <div className="leader-member-detail-table-heading"><strong>Informasi</strong><strong>Detail</strong></div>
            <div><span>Nama lengkap</span><strong>{selectedMember.name}</strong></div>
            <div><span>Email</span><strong>{selectedMember.email}</strong></div>
            <div><span>Nomor anggota</span><strong>{selectedMember.number}</strong></div>
            <div><span>Jenis anggota</span><strong>{selectedMember.type}</strong></div>
            <div><span>Kelas</span><strong>{selectedMember.className}</strong></div>
            <div><span>Tanggal daftar</span><strong>{selectedMember.registered}</strong></div>
            <div><span>Status</span><strong>{selectedMember.status}</strong></div>
          </div>
        </section>
      </div>}
    </div>
  )
}

type MemberStatsPeriod = '7 Hari Terakhir' | '1 Bulan' | '6 Bulan' | '1 Tahun' | 'Semua Waktu'
type MemberGrowthSeries = { labels: string[]; values: number[]; newMembers: number; comparison: string }

function isMemberStatsPeriod(value: string): value is MemberStatsPeriod {
  return value === '7 Hari Terakhir' || value === '1 Bulan' || value === '6 Bulan' || value === '1 Tahun' || value === 'Semua Waktu'
}

const memberGrowthData: Record<MemberStatsPeriod, MemberGrowthSeries> = {
  '7 Hari Terakhir': { labels: ['25 Des', '26 Des', '27 Des', '28 Des', '29 Des', '30 Des', '31 Des'], values: [241, 242, 243, 243, 245, 247, 248], newMembers: 7, comparison: '+3%' },
  '1 Bulan': { labels: ['1–5', '6–10', '11–15', '16–20', '21–25', '26–31'], values: [220, 224, 230, 234, 242, 248], newMembers: 28, comparison: '+12%' },
  '6 Bulan': { labels: ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], values: [124, 142, 168, 190, 219, 248], newMembers: 124, comparison: '+22%' },
  '1 Tahun': { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], values: [92, 105, 118, 132, 147, 160, 174, 188, 205, 218, 232, 248], newMembers: 156, comparison: '+18%' },
  'Semua Waktu': { labels: ['2020', '2021', '2022', '2023', '2024', '2025', '2026', '2027'], values: [40, 62, 81, 104, 132, 165, 208, 248], newMembers: 248, comparison: 'Tidak ada periode pembanding' },
}

function LeaderMemberStatisticsPage() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState<MemberStatsPeriod>('1 Bulan')
  const series = memberGrowthData[period]
  const isAllTime = period === 'Semua Waktu'

  return (
    <div className="leader-member-statistics-page">
      <header className="leader-member-statistics-header">
        <div><span>ANALISIS KEANGGOTAAN</span><h1>Statistik Anggota</h1><p>Analisis perkembangan dan aktivitas keanggotaan perpustakaan.</p></div>
        <div className="leader-member-statistics-actions">
          <div className="leader-member-period-control"><small>Periode</small><LeaderBooksFilter id="member-statistics-period" label="Periode" icon={CalendarDays} value={period} options={['7 Hari Terakhir', '1 Bulan', '6 Bulan', '1 Tahun', 'Semua Waktu']} onChange={(value) => { if (isMemberStatsPeriod(value)) setPeriod(value) }} className="member-statistics-period-filter" /></div>
          <button type="button" className="leader-member-back-button" onClick={() => navigate('/pimpinan/members')}><ChevronLeft size={16} /> Data Anggota</button>
        </div>
      </header>

      <section className="leader-member-overview" aria-label="Ringkasan statistik anggota">
        <article className="leader-member-overview-card blue"><span><UsersRound size={20} /></span><div><small>Total Anggota</small><strong>248</strong><em>Seluruh anggota terdaftar</em></div></article>
        <article className="leader-member-overview-card green"><span><CheckCircle2 size={20} /></span><div><small>Anggota Aktif</small><strong>230</strong><em>92,7% dari total anggota</em></div></article>
        <article className="leader-member-overview-card purple"><span><GraduationCap size={21} /></span><div><small>Anggota Siswa</small><strong>200</strong><em>80,6% dari total anggota</em></div></article>
        <article className="leader-member-overview-card orange"><span><Clock3 size={20} /></span><div><small>Menunggu Persetujuan</small><strong>18</strong><em>Perlu ditinjau</em></div></article>
      </section>

      <section className="leader-member-statistics-charts">
        <article className="leader-card leader-member-growth-card">
          <div className="leader-member-stat-card-heading"><div><span className="blue"><ChartNoAxesCombined size={17} /></span><div><h2>Pertumbuhan Anggota</h2><p>Jumlah anggota terdaftar dari waktu ke waktu</p></div></div><b>{period}</b></div>
          <MemberGrowthChart series={series} />
          <p className="leader-member-chart-note"><i /> Data ilustrasi, bukan data perpustakaan sebenarnya.</p>
        </article>

        <article className="leader-card leader-member-composition-card">
          <div className="leader-member-stat-card-heading"><div><span className="purple"><UsersRound size={17} /></span><div><h2>Komposisi Anggota</h2><p>Pembagian berdasarkan jenis anggota</p></div></div></div>
          <div className="leader-member-composition">
            <div className="leader-member-donut" role="img" aria-label="Komposisi anggota: 8 eksternal, 200 siswa, 40 staf" style={{ background: 'conic-gradient(#9a74e5 0 3%, #4c82e3 3% 84%, #40b58c 84% 100%)' }}><div><strong>248</strong><small>Anggota</small></div></div>
            <div className="leader-member-composition-legend">
              <div><span className="external" /><span>Eksternal</span><strong>8 <small>(3%)</small></strong></div>
              <div><span className="student" /><span>Siswa</span><strong>200 <small>(81%)</small></strong></div>
              <div><span className="staff" /><span>Staf</span><strong>40 <small>(16%)</small></strong></div>
            </div>
          </div>
          <p className="leader-member-chart-note"><i /> Data ilustrasi, bukan data perpustakaan sebenarnya.</p>
        </article>
      </section>

      <section className="leader-member-statistics-bottom">
        <article className="leader-card leader-member-status-card">
          <div className="leader-member-stat-card-heading"><div><span className="green"><CheckCircle2 size={17} /></span><div><h2>Status Keanggotaan</h2><p>Ringkasan status seluruh pendaftaran</p></div></div></div>
          <div className="leader-member-status-table">
            <div className="head"><strong>Status</strong><strong>Jumlah</strong></div>
            <div><span><i className="approved" />Disetujui</span><strong>230</strong></div>
            <div><span><i className="pending" />Menunggu</span><strong>18</strong></div>
            <div><span><i className="rejected" />Ditolak</span><strong>0</strong></div>
            <div className="total"><strong>Total</strong><strong>248</strong></div>
          </div>
          <p className="leader-member-chart-note"><i /> Data ilustrasi, bukan data perpustakaan sebenarnya.</p>
        </article>

        <article className="leader-card leader-member-insights-card">
          <div className="leader-member-stat-card-heading"><div><span className="orange"><Lightbulb size={17} /></span><div><h2>Kesimpulan &amp; Rekomendasi</h2><p>Catatan perkembangan anggota · {period}</p></div></div></div>
          <div className="leader-member-insights-list">
            <article><span className="blue"><ChartNoAxesCombined size={16} /></span><div><strong>Perkembangan jumlah anggota</strong><p>{isAllTime ? 'Sebanyak 248 anggota tercatat pada rentang waktu yang ditampilkan.' : `${series.newMembers} anggota baru tercatat pada ${period.toLocaleLowerCase('id')}.`}</p></div></article>
            <article><span className="purple"><GraduationCap size={16} /></span><div><strong>Perbandingan siswa dan staf</strong><p>200 siswa, 40 staf, dan 8 anggota eksternal. Anggota siswa merupakan kelompok terbesar.</p></div></article>
            <article><span className="orange"><Clock3 size={16} /></span><div><strong>Pendaftaran menunggu persetujuan</strong><p>18 pendaftaran masih menunggu. Tinjau data pendaftar agar proses keanggotaan tetap lancar.</p></div></article>
            <article><span className="green"><Activity size={16} /></span><div><strong>Perubahan dibanding periode sebelumnya</strong><p>{isAllTime ? 'Rentang semua waktu menjadi acuan; tidak ada periode sebelumnya untuk dibandingkan.' : `Jumlah anggota meningkat ${series.comparison} dibandingkan periode sebelumnya.`}</p></div></article>
          </div>
        </article>
      </section>
    </div>
  )
}

function MemberGrowthChart({ series }: { series: MemberGrowthSeries }) {
  const x = (index: number) => 48 + index * (624 / Math.max(series.values.length - 1, 1))
  const y = (value: number) => 208 - value * (166 / 260)
  const line = series.values.map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index)} ${y(value)}`).join(' ')
  const area = `${line} L${x(series.values.length - 1)} 210 L48 210 Z`

  return <div className="leader-member-growth-chart"><svg viewBox="0 0 700 250" role="img" aria-label={`Grafik pertumbuhan anggota untuk ${series.labels.length} titik periode`}>
    <defs><linearGradient id="member-growth-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4385e5" stopOpacity=".24" /><stop offset="1" stopColor="#4385e5" stopOpacity=".015" /></linearGradient><linearGradient id="member-growth-line" x1="0" x2="1"><stop offset="0" stopColor="#4c83e7" /><stop offset="1" stopColor="#7966d9" /></linearGradient></defs>
    {[42, 84, 126, 168, 210].map((lineY, index) => <g key={lineY}><line className="leader-member-grid-line" x1="45" x2="680" y1={lineY} y2={lineY} /><text className="leader-member-axis-label" x="5" y={lineY + 3}>{260 - index * 65}</text></g>)}
    <path d={area} fill="url(#member-growth-fill)" />
    <path className="leader-member-growth-line" d={line} />
    {series.values.map((value, index) => <circle className="leader-member-growth-point" key={`${series.labels[index]}-${value}`} cx={x(index)} cy={y(value)} r={series.values.length > 8 ? 3 : 4} />)}
    {series.labels.map((label, index) => <text className="leader-member-axis-label x" key={label} x={x(index)} y="237" textAnchor="middle">{label}</text>)}
  </svg></div>
}

function LeaderEvaluationPage() {
  const [period, setPeriod] = useState('Januari 2027')
  const [reportOpen, setReportOpen] = useState(false)
  const [printDate, setPrintDate] = useState('')
  const [note, setNote] = useState('Perlu menambah koleksi buku populer dan meningkatkan sosialisasi pengembalian tepat waktu kepada anggota.')
  const [savedNote, setSavedNote] = useState(note)
  const evaluationPeriods = ['Januari 2027', 'Desember 2026', 'November 2026', 'Oktober 2026', 'September 2026', 'Agustus 2026', 'Juli 2026', 'Juni 2026', 'Mei 2026', 'April 2026', 'Maret 2026', 'Februari 2026']
  const periodIndex = evaluationPeriods.indexOf(period)
  const performanceHistory = [
    { month: 'Jan', loans: 70, returns: 65 },
    { month: 'Feb', loans: 80, returns: 72 },
    { month: 'Mar', loans: 95, returns: 83 },
    { month: 'Apr', loans: 108, returns: 96 },
    { month: 'Mei', loans: 118, returns: 105 },
    { month: 'Jun', loans: 128, returns: 116 },
    { month: 'Jul', loans: 136, returns: 124 },
    { month: 'Agu', loans: 145, returns: 140 },
    { month: 'Sep', loans: 155, returns: 148 },
    { month: 'Okt', loans: 165, returns: 155 },
    { month: 'Nov', loans: 175, returns: 163 },
    { month: 'Des', loans: 180, returns: 170 },
    { month: 'Jan', loans: 185, returns: 170 },
  ]
  const historyEndIndex = performanceHistory.length - 1 - periodIndex
  const chartHistory = performanceHistory.slice(Math.max(0, historyEndIndex - 4), historyEndIndex + 1)
  const currentMonth = performanceHistory[historyEndIndex]
  const indicators = [
    { title: 'Ketersediaan Koleksi', score: Math.max(65, 85 - periodIndex), tone: 'blue', note: 'Koleksi yang tersedia memenuhi sebagian besar kebutuhan anggota.' },
    { title: 'Layanan Peminjaman', score: Math.max(70, 92 - periodIndex), tone: 'purple', note: 'Layanan peminjaman berjalan cepat dan tertib.' },
    { title: 'Ketepatan Pengembalian', score: Math.max(70, 92 - periodIndex), tone: 'green', note: 'Mayoritas anggota mengembalikan buku tepat waktu.' },
    { title: 'Keterlibatan Anggota', score: Math.max(68, 91 - periodIndex), tone: 'orange', note: 'Partisipasi anggota dalam menggunakan layanan perpustakaan.' },
  ]
  const performanceIndex = Math.round(indicators.reduce((total, item) => total + item.score, 0) / indicators.length)
  const totalBooks = Math.max(1160, 1250 - periodIndex * 8)
  const activeMembers = Math.max(260, 320 - periodIndex * 4)
  const onTimeReturns = Math.max(75, 92 - periodIndex)
  const targetLoans = 200
  const targetProgress = Math.min(100, Math.round((currentMonth.loans / targetLoans) * 100))
  const previousMonth = performanceHistory[Math.max(0, historyEndIndex - 1)]
  const growthPercent = previousMonth.loans ? Math.round(((currentMonth.loans - previousMonth.loans) / previousMonth.loans) * 100) : 0

  function openReportPreview() {
    setPrintDate(new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }))
    setReportOpen(true)
  }

  function categoryForScore(score: number) {
    if (score >= 90) return 'Sangat Baik'
    if (score >= 80) return 'Baik'
    return 'Perlu Ditingkatkan'
  }

  return (
    <div className="leader-evaluation-page">
      <header className="leader-evaluation-header">
        <span className="leader-evaluation-header-icon"><ChartNoAxesCombined size={25} /></span>
        <div className="leader-evaluation-header-copy"><h1>Evaluasi Kinerja Perpustakaan</h1><p>Pantau pencapaian dan evaluasi operasional perpustakaan berdasarkan data sistem.</p></div>
        <div className="leader-evaluation-header-actions">
          <div className="leader-evaluation-period"><small>Periode Evaluasi</small><LeaderBooksFilter id="evaluation-month-filter" label="Bulanan" icon={CalendarDays} value={period} options={evaluationPeriods} onChange={setPeriod} className="evaluation-month-filter" /></div>
          <button type="button" className="leader-evaluation-print-button" onClick={openReportPreview}><ArrowDownToLine size={16} /> Cetak Laporan</button>
        </div>
      </header>

      <section className="leader-evaluation-kpis" aria-label="Ringkasan kinerja perpustakaan">
        <article className="leader-evaluation-kpi blue"><span><BookOpen size={23} /></span><div><small>Total Koleksi Buku</small><strong>{totalBooks.toLocaleString('id-ID')}</strong><em>↑ +2%</em></div><i><BookOpen size={70} /></i></article>
        <article className="leader-evaluation-kpi purple"><span><UsersRound size={23} /></span><div><small>Anggota Aktif</small><strong>{activeMembers}</strong><em>↑ +5%</em></div><i><UsersRound size={72} /></i></article>
        <article className="leader-evaluation-kpi green"><span><BookCopy size={23} /></span><div><small>Peminjaman</small><strong>{currentMonth.loans}</strong><em>↑ +{growthPercent}%</em></div><i><BookCopy size={70} /></i></article>
        <article className="leader-evaluation-kpi sky"><span><Clock3 size={23} /></span><div><small>Pengembalian Tepat Waktu</small><strong>{onTimeReturns}%</strong><em>↑ +3%</em></div><i><Clock3 size={70} /></i></article>
      </section>

      <section className="leader-evaluation-primary-grid">
        <article className="leader-card leader-evaluation-analysis">
          <div className="leader-evaluation-card-heading"><h2><BarChart3 size={19} /> Analisis Kinerja</h2><div className="leader-evaluation-legend"><span><i className="loan" /> Peminjaman</span><span><i className="return" /> Pengembalian</span></div></div>
          <EvaluationPerformanceChart history={chartHistory} />
        </article>
        <article className="leader-card leader-evaluation-target">
          <div className="leader-evaluation-card-heading"><h2><span className="leader-evaluation-check"><CheckCircle2 size={16} /></span> Pencapaian Target</h2></div>
          <div className="leader-evaluation-target-content"><div className="leader-evaluation-target-ring" style={{ background: `conic-gradient(#2878dd 0 ${targetProgress}%, #dceaff ${targetProgress}% 100%)` }}><div><strong>{targetProgress}%</strong><small>Terpenuhi</small></div></div><div className="leader-evaluation-target-copy"><p>Target Peminjaman<strong>{targetLoans} transaksi</strong></p><p>Realisasi<strong>{currentMonth.loans} transaksi</strong></p></div></div>
          <div className="leader-evaluation-target-note"><CheckCircle2 size={16} />{targetProgress >= 90 ? 'Target tercapai dengan baik.' : 'Terus tingkatkan aktivitas peminjaman.'}</div>
        </article>
      </section>

      <section className="leader-evaluation-secondary-grid">
        <article className="leader-card leader-evaluation-collection">
          <div className="leader-evaluation-card-heading"><h2><BookOpen size={18} /> Evaluasi Koleksi Buku</h2></div>
          <div className="leader-evaluation-collection-content"><div className="leader-evaluation-collection-ring"><div><strong>{indicators[0].score}%</strong></div><b>Ketersediaan<br />Koleksi</b></div><div className="leader-evaluation-collection-detail"><span className={`leader-evaluation-status ${categoryForScore(indicators[0].score) === 'Baik' ? 'good' : 'excellent'}`}>{categoryForScore(indicators[0].score)}</span><p>Koleksi yang sering dicari:</p><ul><li>Pemrograman</li><li>Desain Grafis</li><li>Pengembangan Diri</li></ul></div></div>
        </article>

        <article className="leader-card leader-evaluation-results">
          <div className="leader-evaluation-card-heading"><h2><ClipboardCheck size={18} /> Hasil Evaluasi</h2></div>
          <div className="leader-evaluation-result-box good"><strong><CheckCircle2 size={17} /> Hal yang sudah baik</strong><ul><li>Aktivitas peminjaman mengalami peningkatan.</li><li>Sebagian besar pengembalian tepat waktu.</li></ul></div>
          <div className="leader-evaluation-result-box improve"><strong><AlertTriangle size={17} /> Hal yang perlu ditingkatkan</strong><ul><li>Mengoptimalkan ketersediaan buku yang sering dicari.</li><li>Mengurangi keterlambatan pengembalian.</li></ul></div>
        </article>

        <article className="leader-card leader-evaluation-notes">
          <div className="leader-evaluation-card-heading"><h2><FileText size={18} /> Catatan &amp; Tindak Lanjut Pimpinan</h2></div>
          <label className="leader-evaluation-note-input"><span className="leader-visually-hidden">Catatan dan tindak lanjut</span><textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} /></label>
          <p className="leader-evaluation-note-date"><CalendarDays size={14} />{savedNote === note ? 'Catatan tersimpan' : 'Perubahan belum disimpan'} · Periode {period}</p>
          <button type="button" className="leader-evaluation-save-note" onClick={() => { const cleanNote = note.trim(); setNote(cleanNote); setSavedNote(cleanNote) }}><CheckCircle2 size={14} /> Simpan Catatan</button>
        </article>
      </section>

      <section className="leader-card leader-evaluation-indicators">
        <div className="leader-evaluation-card-heading"><h2><ClipboardCheck size={18} /> Indikator Evaluasi</h2><span>{period}</span></div>
        <div className="leader-evaluation-indicator-list">{indicators.map((item) => <article key={item.title}>
          <div><strong>{item.title}</strong><small>{item.note}</small></div>
          <div className="leader-evaluation-progress" role="progressbar" aria-label={item.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.score}><i className={item.tone} style={{ width: `${item.score}%` }} /></div>
          <strong className="leader-evaluation-value">{item.score}%</strong>
          <span className={`leader-evaluation-status ${item.score >= 90 ? 'excellent' : item.score >= 80 ? 'good' : 'needs-improvement'}`}>{categoryForScore(item.score)}</span>
        </article>)}</div>
      </section>

      {reportOpen && <div className="leader-evaluation-report-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setReportOpen(false) }}>
        <section className="leader-evaluation-report-preview" role="dialog" aria-modal="true" aria-labelledby="leader-evaluation-preview-title">
          <header className="leader-evaluation-report-toolbar"><div><h2 id="leader-evaluation-preview-title">Pratinjau Laporan Evaluasi</h2><p>Periksa isi laporan sebelum mencetak atau menyimpan sebagai PDF.</p></div><button type="button" aria-label="Tutup pratinjau" onClick={() => setReportOpen(false)}><X size={19} /></button></header>
          <div className="leader-evaluation-report-scroll">
            <article className="leader-evaluation-report-sheet">
              <header className="leader-evaluation-report-title"><span>PUSTAKAIN · LAPORAN RESMI</span><h1>HALAMAN LAPORAN<br />EVALUASI KINERJA PERPUSTAKAAN</h1><p>Perpustakaan SMK PGRI Wlingi</p></header>
              <div className="leader-evaluation-report-meta"><div><small>Periode evaluasi</small><strong>{period}</strong></div><div><small>Tanggal cetak</small><strong>{printDate}</strong></div><div><small>Nama penanggung jawab</small><strong>Pimpinan</strong></div></div>

              <section className="leader-evaluation-report-section"><h2>A. Ringkasan Kinerja</h2><div className="leader-evaluation-report-summary"><div><span>Indeks kinerja perpustakaan</span><strong>{performanceIndex}/100</strong></div><div><span>Ketersediaan koleksi</span><strong>{indicators[0].score}%</strong></div><div><span>Layanan peminjaman</span><strong>{indicators[1].score}%</strong></div><div><span>Ketepatan pengembalian</span><strong>{onTimeReturns}%</strong></div><div><span>Keterlibatan anggota</span><strong>{indicators[3].score}%</strong></div></div></section>

              <section className="leader-evaluation-report-section"><h2>B. Indikator Evaluasi</h2><table className="leader-evaluation-report-table"><thead><tr><th>Indikator</th><th>Nilai</th><th>Kategori Penilaian</th></tr></thead><tbody>{indicators.map((item) => <tr key={item.title}><td>{item.title}</td><td>{item.score}%</td><td>{categoryForScore(item.score)}</td></tr>)}</tbody></table></section>

              <section className="leader-evaluation-report-section"><h2>C. Analisis Kinerja</h2><p className="leader-evaluation-report-caption">Perkembangan peminjaman dan pengembalian buku pada bulan-bulan yang ditampilkan.</p><EvaluationPerformanceChart history={chartHistory} compact /></section>

              <section className="leader-evaluation-report-section"><h2>D. Hasil Evaluasi</h2><p><strong>Hal yang sudah baik:</strong> Aktivitas peminjaman mengalami peningkatan dan sebagian besar pengembalian dilakukan tepat waktu.</p><p><strong>Hal yang perlu ditingkatkan:</strong> Ketersediaan buku yang sering dicari dan pengurangan keterlambatan pengembalian.</p><p><strong>Rekomendasi perbaikan:</strong> Menambah koleksi sesuai tren kebutuhan anggota, serta memperkuat pengingat jatuh tempo melalui kanal komunikasi perpustakaan.</p></section>

              <section className="leader-evaluation-report-section"><h2>E. Kesimpulan</h2><p>Kinerja perpustakaan pada periode {period} berada pada kategori <strong>{categoryForScore(performanceIndex)}</strong> dengan indeks {performanceIndex}/100. Peningkatan layanan dan pemantauan koleksi secara berkala perlu dilanjutkan agar kebutuhan anggota terpenuhi.</p></section>

              <section className="leader-evaluation-report-section leader-evaluation-approval"><h2>F. Pengesahan</h2><div><p>Wlingi, {printDate}</p><p>Pimpinan Perpustakaan</p><span /><strong>Pimpinan</strong></div></section>
              <footer className="leader-evaluation-report-footer">Dokumen dibuat secara otomatis oleh sistem PustakaIn · {period}</footer>
            </article>
          </div>
          <footer className="leader-evaluation-report-actions"><span>Gunakan dialog berikutnya untuk memilih printer atau “Simpan sebagai PDF”.</span><button type="button" onClick={() => window.print()}><ArrowDownToLine size={16} /> Cetak / Unduh PDF</button></footer>
        </section>
      </div>}
    </div>
  )
}

function EvaluationPerformanceChart({ history, compact = false }: { history: { month: string; loans: number; returns: number }[]; compact?: boolean }) {
  const maxValue = 200
  const chartBottom = 218
  const chartTop = 42
  const chartHeight = chartBottom - chartTop
  const groupWidth = 600 / Math.max(history.length, 1)
  const barWidth = Math.min(34, groupWidth * .28)
  const chartY = (value: number) => chartBottom - (value / maxValue) * chartHeight

  return <div className={`leader-evaluation-performance-chart ${compact ? 'compact' : ''}`}><svg viewBox="0 0 660 265" role="img" aria-label="Grafik perkembangan peminjaman dan pengembalian buku">
    {[0, 50, 100, 150, 200].map((value) => <g key={value}><line className="leader-evaluation-chart-grid" x1="48" x2="646" y1={chartY(value)} y2={chartY(value)} /><text className="leader-evaluation-chart-axis" x="6" y={chartY(value) + 4}>{value}</text></g>)}
    {history.map((item, index) => {
      const center = 55 + index * groupWidth + groupWidth / 2
      const loanX = center - barWidth - 2
      const returnX = center + 2
      return <g key={`${item.month}-${index}`}>
        <rect className="leader-evaluation-chart-bar loan" x={loanX} y={chartY(item.loans)} width={barWidth} height={chartBottom - chartY(item.loans)} rx="5" />
        <rect className="leader-evaluation-chart-bar return" x={returnX} y={chartY(item.returns)} width={barWidth} height={chartBottom - chartY(item.returns)} rx="5" />
        <text className="leader-evaluation-chart-value" x={loanX + barWidth / 2} y={chartY(item.loans) - 6} textAnchor="middle">{item.loans}</text>
        <text className="leader-evaluation-chart-value" x={returnX + barWidth / 2} y={chartY(item.returns) - 6} textAnchor="middle">{item.returns}</text>
        <text className="leader-evaluation-chart-month" x={center} y="246" textAnchor="middle">{item.month}</text>
      </g>
    })}
  </svg></div>
}

function LeaderBooksPage({ search: globalSearch }: { search: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [year, setYear] = useState('2026')
  const [category, setCategory] = useState('Semua Kategori')
  const [genre, setGenre] = useState('Semua Genre')
  const [query, setQuery] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const bookId = location.pathname.split('/')[3]
  const detailBook = bookId ? collectionBooks.find((book) => book.id === bookId) : undefined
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

  if (bookId) {
    if (!detailBook) {
      return <section className="leader-card leader-book-not-found"><BookOpen size={30} /><h1>Buku tidak ditemukan</h1><p>Detail buku yang diminta tidak tersedia.</p><button type="button" onClick={() => navigate('/pimpinan/books')}><ChevronLeft size={16} /> Kembali ke koleksi</button></section>
    }
    return <LeaderBookDetailPage book={detailBook} onBack={() => navigate('/pimpinan/books')} onReports={() => navigate('/pimpinan/reports')} />
  }

  return (
    <div className="leader-books-page">
      <section className="leader-books-hero">
        <div className="leader-books-title">
          <span><BookOpen size={30} /></span>
          <div><h1>Data Koleksi Buku</h1><p>Pantau informasi koleksi buku di perpustakaan.</p></div>
        </div>
      </section>

      <section className="leader-collection-stats">
        <article className="blue"><span><BookOpen size={23} /></span><div><small>Total Buku</small><strong>12.480</strong><em>↑ +2%</em></div><i /></article>
        <article className="purple"><span><Folder size={23} /></span><div><small>Kategori Buku</small><strong>28</strong><em>↑ +1%</em></div><i /></article>
        <article className="green"><span><Tag size={23} /></span><div><small>Genre Buku</small><strong>45</strong><em>↑ +3%</em></div><i /></article>
        <article className="orange"><span><CalendarDays size={23} /></span><div><small>Ditambahkan Bulan Ini</small><strong>120</strong><em>↑ +5%</em></div><i /></article>
      </section>

      <section className="leader-books-filters" aria-label="Filter koleksi buku">
        <LeaderBooksFilter id="leader-book-year-filter" label="Tahun" icon={CalendarDays} value={year} options={['2026', '2025', '2024', 'Semua Tahun']} onChange={setYear} className="year" />
        <LeaderBooksFilter id="leader-book-category-filter" label="Kategori" icon={Folder} value={category} options={['Semua Kategori', ...categories]} onChange={setCategory} className="category" />
        <LeaderBooksFilter id="leader-book-genre-filter" label="Genre" icon={Tag} value={genre} options={['Semua Genre', ...genres]} onChange={setGenre} className="genre" />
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
              <td><button type="button" className="leader-book-detail-button" onClick={() => navigate(`/pimpinan/books/${book.id}`)}><Eye size={15} /> Detail</button></td>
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

    </div>
  )
}

function LeaderBookDetailPage({ book, onBack, onReports }: {
  book: (typeof collectionBooks)[number]
  onBack: () => void
  onReports: () => void
}) {
  const borrowedCopies = book.copies - book.availableCopies
  const history = [
    { title: 'Ditambahkan ke koleksi', detail: 'oleh Budi Santoso · 31 Desember 2026, 14:20', tone: 'green' },
    ...(borrowedCopies > 0 ? [{ title: 'Dipinjam oleh Andi Pratama', detail: 'Kelas XII RPL 2 · 20 Desember 2026, 10:15', tone: 'blue' }] : []),
    { title: borrowedCopies > 0 ? 'Pengembalian sebelumnya' : 'Pengecekan koleksi', detail: 'Status terakhir diperbarui · 15 Desember 2026, 16:30', tone: 'green' },
  ]

  return (
    <div className="leader-book-detail-page">
      <header className="leader-book-detail-heading">
        <button type="button" className="leader-book-back-button" onClick={onBack}><ChevronLeft size={17} /> Kembali ke koleksi</button>
        <div><span>DATA KOLEKSI BUKU</span><h1>Detail Buku</h1><p>Informasi lengkap mengenai buku di perpustakaan.</p></div>
        <button type="button" className="leader-book-report-button" onClick={onReports}><BarChart3 size={16} /> Lihat Laporan</button>
      </header>

      <div className="leader-book-detail-grid">
        <aside className="leader-book-detail-left">
          <div className={`leader-book-detail-cover ${book.cover}`}>
            <small>PUSTAKAIN COLLECTION</small>
            <BookOpen size={34} />
            <strong>{book.title}</strong>
            <i />
            <span>{book.author}</span>
          </div>
          <span className={`leader-book-status detail ${book.availableCopies > 0 ? 'available' : 'borrowed'}`}><i />{book.availableCopies > 0 ? 'Tersedia' : 'Sedang Dipinjam'}</span>
        </aside>

        <div className="leader-book-detail-main">
          <section className="leader-card leader-book-information">
            <h2><span><BookOpen size={17} /></span> Informasi Buku</h2>
            <dl>
              <div><dt>Judul Buku</dt><dd>{book.title}</dd></div>
              <div><dt>Penulis</dt><dd>{book.author}</dd></div>
              <div><dt>Penerbit</dt><dd>{book.publisher}</dd></div>
              <div><dt>Kategori</dt><dd><span className={`leader-book-category ${book.cover}`}>{book.category}</span></dd></div>
              <div><dt>Genre</dt><dd><span className="leader-book-category rose">{book.genre}</span></dd></div>
              <div><dt>Tahun Terbit</dt><dd>{book.year}</dd></div>
              <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
              <div><dt>Lokasi Rak</dt><dd><span className="leader-book-category">{book.shelf}</span></dd></div>
            </dl>
          </section>

          <section className="leader-card leader-book-description">
            <h2><FileText size={17} /> Deskripsi</h2>
            <p>{book.description}</p>
          </section>

          <section className="leader-card leader-book-history">
            <h2><Clock3 size={17} /> Riwayat Buku</h2>
            <div>{history.map((item) => <article key={item.title}><i className={item.tone}><CheckCircle2 size={13} /></i><span><strong>{item.title}</strong><small>{item.detail}</small></span></article>)}</div>
          </section>
        </div>

        <aside className="leader-card leader-book-collection-summary">
          <h2><BarChart3 size={17} /> Ringkasan Koleksi</h2>
          <article><span className="blue"><BookOpen size={20} /></span><div><strong>{book.copies}</strong><small>Total Eksemplar</small></div></article>
          <article><span className="green"><CheckCircle2 size={20} /></span><div><strong>{book.availableCopies}</strong><small>Tersedia</small></div></article>
          <article><span className="orange"><Clock3 size={20} /></span><div><strong>{borrowedCopies}</strong><small>Dipinjam</small></div></article>
        </aside>
      </div>
    </div>
  )
}

function LeaderBooksFilter({ id, label, icon: Icon, value, options, onChange, className }: {
  id: string
  label: string
  icon: LucideIcon
  value: string
  options: string[]
  onChange: (value: string) => void
  className: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`leader-books-filter-dropdown ${className} ${open ? 'is-open' : ''}`} onBlur={(event) => {
      const nextTarget = event.relatedTarget
      if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setOpen(false)
    }} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
      <button type="button" className="leader-books-filter-trigger" aria-label={`${label}, saat ini ${value}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} onClick={() => setOpen((current) => !current)}>
        <Icon size={17} /><span>{label}</span><strong>{value}</strong><ChevronDown size={15} className={open ? 'is-rotated' : ''} />
      </button>
      {open && <div className="leader-books-filter-options" id={id} role="listbox" aria-label={`Pilih ${label.toLocaleLowerCase('id')}`}>
        {options.map((option) => <button type="button" role="option" aria-selected={value === option} className={value === option ? 'selected' : ''} key={option} onClick={() => { onChange(option); setOpen(false) }}>
          <Icon size={17} /><span>{option}</span>
        </button>)}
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
