import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Barcode,
  Bell,
  Bookmark,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileText,
  Heart,
  History,
  Home,
  AlertTriangle,
  LogOut,
  MapPin,
  Mic,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Tag,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import type { LucideIcon } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import borrowingGuideGirl from '../assets/borrowing-guide-girl.png'
import { apiRequest } from '../shared/api'
import './UserApp.css'

type Book = {
  id: number
  title: string
  author: string
  category: string
  genre: string
  publisher: string
  year: string
  isbn: string
  shelf: string
  floor: string
  image: string
  tone: string
  description: string
  stock: number
}

type Page = 'welcome' | 'home' | 'search' | 'voice' | 'detail' | 'borrower' | 'borrow-success' | 'recommendations' | 'location' | 'history' | 'loans' | 'favorites' | 'profile' | 'guide' | 'members' | 'registration'
type Filter = 'Semua' | 'Buku' | 'Penulis' | 'Kategori'
type UserCategory = 'student' | 'visitor'
type MemberNavId = 'home' | 'search' | 'loans' | 'history' | 'favorites'
type BorrowerIdentity = {
  category: UserCategory
  name: string
  nis?: string
  studentClass?: string
  identityNumber?: string
  schoolOrigin?: string
  quantity: number
  bookId: number
}

type LoanRecord = BorrowerIdentity & {
  createdAt: string
  status: string
  transactionNumber: string
}

const books: Book[] = [
  {
    id: 1,
    title: 'Bung Karno Penyambung Lidah Rakyat',
    author: 'Cindy Adams',
    category: 'Biografi',
    genre: 'Sejarah',
    publisher: 'Yayasan Bung Karno',
    year: '2014',
    isbn: '978-602-1234-567',
    shelf: 'A-01',
    floor: 'Lantai 1',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85',
    tone: 'red',
    description: 'Kisah perjalanan hidup Soekarno, sang proklamator, pemimpin, dan pemikir besar yang meletakkan dasar bagi kemerdekaan Indonesia.',
    stock: 3,
  },
  {
    id: 2,
    title: 'Laskar Pelangi',
    author: 'Andrea Hirata',
    category: 'Novel',
    genre: 'Fiksi',
    publisher: 'Bentang Pustaka',
    year: '2005',
    isbn: '978-979-3062-79-2',
    shelf: 'B-02',
    floor: 'Lantai 1',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=85',
    tone: 'teal',
    description: 'Perjuangan sepuluh anak di Belitung untuk meraih pendidikan dan mengejar mimpi, ditemani para guru yang menginspirasi.',
    stock: 5,
  },
  {
    id: 3,
    title: 'Indonesia Zaman Dulu',
    author: 'R. Soekmono',
    category: 'Sejarah',
    genre: 'Sejarah',
    publisher: 'Pustaka Nusantara',
    year: '2019',
    isbn: '978-602-8899-10-1',
    shelf: 'C-03',
    floor: 'Lantai 2',
    image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=700&q=85',
    tone: 'olive',
    description: 'Jelajahi jejak kerajaan dan masyarakat Nusantara melalui cerita, peninggalan, serta budaya yang membentuk Indonesia.',
    stock: 2,
  },
  {
    id: 4,
    title: 'Tokoh-Tokoh Indonesia',
    author: 'Dewi Anggraini',
    category: 'Biografi',
    genre: 'Biografi',
    publisher: 'Cakrawala Ilmu',
    year: '2021',
    isbn: '978-623-4556-19-4',
    shelf: 'C-04',
    floor: 'Lantai 2',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=700&q=85',
    tone: 'sand',
    description: 'Kumpulan kisah tokoh inspiratif Indonesia dari berbagai bidang yang memberi dampak bagi bangsa dan generasi berikutnya.',
    stock: 4,
  },
  {
    id: 5,
    title: 'Sejarah Nusantara',
    author: 'M. Yamin',
    category: 'Sejarah',
    genre: 'Sejarah',
    publisher: 'Pustaka Nusantara',
    year: '2018',
    isbn: '978-602-7854-11-8',
    shelf: 'D-02',
    floor: 'Lantai 2',
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=85',
    tone: 'blue',
    description: 'Ringkasan sejarah kepulauan Indonesia dari masa ke masa, dengan fokus pada peristiwa dan budaya yang membentuk negeri.',
    stock: 1,
  },
  {
    id: 6,
    title: 'Pahlawan Indonesia',
    author: 'Nina Herlina',
    category: 'Biografi',
    genre: 'Biografi',
    publisher: 'Bumi Aksara',
    year: '2020',
    isbn: '978-623-6623-12-5',
    shelf: 'D-03',
    floor: 'Lantai 2',
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=700&q=85',
    tone: 'green',
    description: 'Kisah keberanian para pahlawan Indonesia yang mengajarkan arti perjuangan, persatuan, dan cinta tanah air.',
    stock: 6,
  },
]

const searchHistory = [
  { query: 'Buku tentang sejarah', date: '28 Des 2026', time: '14.30', type: 'Suara' },
  { query: 'Bung Karno', date: '28 Des 2026', time: '13.20', type: 'Ketik' },
  { query: 'Novel romantis', date: '27 Des 2026', time: '17.10', type: 'Ketik' },
  { query: 'Buku anak', date: '27 Des 2026', time: '15.45', type: 'Suara' },
]

function readLoanRecords(): LoanRecord[] {
  try {
    const stored = JSON.parse(localStorage.getItem('pustakain-loan-requests') ?? '[]') as unknown
    return Array.isArray(stored) ? stored as LoanRecord[] : []
  } catch {
    return []
  }
}

const navigation: { id: MemberNavId; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'search', label: 'Katalog Buku', icon: BookOpen },
  { id: 'loans', label: 'Peminjaman Saya', icon: CalendarDays },
  { id: 'history', label: 'Riwayat', icon: History },
  { id: 'favorites', label: 'Favorit', icon: Heart },
]

const pagePaths: Record<Page, string> = {
  welcome: '/',
  home: '/beranda',
  search: '/katalog-buku',
  voice: '/pencarian-suara',
  detail: '/detail-buku',
  borrower: '/identitas-peminjam',
  'borrow-success': '/peminjaman-berhasil',
  guide: '/cara-peminjaman',
  recommendations: '/rekomendasi',
  location: '/lokasi-rak',
  loans: '/peminjaman-saya',
  history: '/riwayat',
  favorites: '/favorit',
  profile: '/profil',
  members: '/anggota',
  registration: '/pendaftaran-anggota',
}

const routePages: Record<string, Page> = {
  '/': 'welcome',
  '/beranda': 'home',
  '/katalog-buku': 'search',
  '/pencarian': 'search',
  '/pencarian-suara': 'voice',
  '/detail-buku': 'detail',
  '/identitas-peminjam': 'borrower',
  '/peminjaman-berhasil': 'borrow-success',
  '/cara-peminjaman': 'guide',
  '/rekomendasi': 'recommendations',
  '/lokasi-rak': 'location',
  '/peminjaman-saya': 'loans',
  '/riwayat': 'history',
  '/favorit': 'favorites',
  '/profil': 'profile',
  '/anggota': 'members',
  '/pendaftaran-anggota': 'registration',
}

function BookCover({ book, className = '' }: { book: Book; className?: string }) {
  return (
    <span className={`book-cover ${book.tone} ${className}`}>
      <img src={book.image} alt="" loading="lazy" />
      <span className="cover-shade" />
      <span className="cover-title">{book.title}</span>
      <span className="cover-author">{book.author}</span>
      <span className="cover-brand">PUSTAKA<span>IN</span></span>
    </span>
  )
}

function revealPageElements() {
  const pageContent = document.querySelector('.page-content')
  if (!pageContent) return

  const candidates = pageContent.querySelectorAll(
    'h1,h2,h3,h4,p,button,.welcome-panel,.home-search,.quick-link,.book-card,.book-section,.history-entry,.loan-history-entry,.profile-stats > div,.detail-card,.metadata-grid > div,.location-info,.library-map,.borrowing-guide-step,.borrower-book-info,.borrower-form,.recommendation-grid,.result-heading,.registration-qr-card,.public-registration-form',
  )
  if (!('IntersectionObserver' in window)) {
    candidates.forEach((element) => element.classList.add('is-fade-visible'))
    return
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-fade-visible', entry.isIntersecting)
    })
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' })

  candidates.forEach((element) => {
    if (element.closest('.loan-print-proof')) return
    element.classList.add('fade-up-reveal')
    observer.observe(element)
  })

  return () => {
    observer.disconnect()
    candidates.forEach((element) => element.classList.remove('fade-up-reveal', 'is-fade-visible'))
  }
}

function Availability({ stock = 1 }: { stock?: number }) {
  return <span className="availability"><i /> {stock > 0 ? `Tersedia (${stock})` : 'Tidak Tersedia'}</span>
}

function BookCard({ book, onOpen }: { book: Book; onOpen: (book: Book) => void }) {
  return (
    <button type="button" className="book-card" onClick={() => onOpen(book)}>
      <BookCover book={book} />
      <span className="book-card-text">
        <strong>{book.title}</strong>
        <small>{book.author}</small>
        <Availability stock={book.stock} />
        <span className="shelf-text"><MapPin size={13} /> Rak {book.shelf}</span>
      </span>
    </button>
  )
}

export default function UserApp() {
  const location = useLocation()
  const navigate = useNavigate()
  const page = routePages[location.pathname] ?? 'welcome'
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('Semua')
  const [selectedBook, setSelectedBook] = useState<Book>(books[0])
  const [userCategory, setUserCategory] = useState<UserCategory>('visitor')
  const [borrowerIdentity, setBorrowerIdentity] = useState<LoanRecord | null>(null)
  const [favorites, setFavorites] = useState<number[]>([2])
  const [loanRecords, setLoanRecords] = useState<LoanRecord[]>(readLoanRecords)
  const [memberName] = useState(() => localStorage.getItem('pustakain-librarian-name') ?? 'Pembaca')
  const [memberRole] = useState(() => localStorage.getItem('pustakain-session-role') === 'anggota' ? 'Anggota' : 'Pengunjung')
  const [listening, setListening] = useState(false)
  const [history, setHistory] = useState(searchHistory)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [sidebarAccountMenuOpen, setSidebarAccountMenuOpen] = useState(false)
  const [topbarAccountMenuOpen, setTopbarAccountMenuOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  useEffect(() => {
    if (!routePages[location.pathname]) navigate('/beranda', { replace: true })
  }, [location.pathname, navigate])

  function setPage(nextPage: Page) {
    if (location.pathname !== pagePaths[nextPage]) navigate(pagePaths[nextPage])
  }

  useEffect(() => revealPageElements(), [page])

  const searchResults = useMemo(() => {
    const term = submittedQuery.toLocaleLowerCase('id')
    return books.filter((book) => {
      const target = filter === 'Penulis'
        ? book.author
        : filter === 'Kategori'
          ? book.category
          : filter === 'Buku'
            ? book.title
            : `${book.title} ${book.author} ${book.category} ${book.genre}`
      return !term || target.toLocaleLowerCase('id').includes(term)
    })
  }, [filter, submittedQuery])
  const favoriteBooks = useMemo(
    () => favorites.slice().reverse()
      .map((id) => books.find((book) => book.id === id))
      .filter((book): book is Book => book !== undefined),
    [favorites],
  )

  function search(value = query) {
    const clean = value.trim()
    setQuery(clean)
    setSubmittedQuery(clean)
    setFilter('Semua')
    setPage('search')
  }

  function openBook(book: Book) {
    setSelectedBook(book)
    setPage('detail')
  }

  function selectUserCategory(category: UserCategory) {
    setUserCategory(category)
    setPage('home')
  }

  function toggleFavorite() {
    setFavorites((current) => current.includes(selectedBook.id)
      ? current.filter((id) => id !== selectedBook.id)
      : [...current, selectedBook.id])
  }

  function navTo(id: MemberNavId) {
    setPage(id)
  }

  function openProfileSettings() {
    setSidebarAccountMenuOpen(false)
    setTopbarAccountMenuOpen(false)
    setPage('profile')
  }

  function signOut() {
    localStorage.removeItem('pustakain-librarian-token')
    localStorage.removeItem('pustakain-pustakawan-session')
    localStorage.removeItem('pustakain-session-role')
    localStorage.removeItem('pustakain-librarian-name')
    setLogoutConfirmOpen(false)
    navigate('/login')
  }

  function continueBorrowing(identity: BorrowerIdentity) {
    const request: LoanRecord = {
      ...identity,
      createdAt: new Date().toISOString(),
      status: 'Menunggu',
      transactionNumber: `PK-${Date.now()}`,
    }
    const updatedRecords = [...loanRecords, request]
    localStorage.setItem('pustakain-loan-requests', JSON.stringify(updatedRecords))
    setLoanRecords(updatedRecords)
    setBorrowerIdentity(request)
    setPage('borrow-success')
  }

  const selectedIsFavorite = favorites.includes(selectedBook.id)
  const activeNav: MemberNavId = page === 'search'
    ? 'search'
    : page === 'loans'
      ? 'loans'
      : page === 'history'
        ? 'history'
        : page === 'favorites'
          ? 'favorites'
          : 'home'
  return (
    <div className={`library-shell ${page === 'welcome' ? 'welcome-mode' : ''} ${page === 'home' ? 'member-dashboard-mode' : ''} ${page === 'borrower' ? 'borrower-mode' : ''} ${page === 'borrow-success' ? 'borrow-success-mode' : ''} ${page === 'voice' ? 'voice-mode' : ''}`}>
      {page !== 'welcome' && page !== 'registration' && page !== 'borrower' && page !== 'borrow-success' && (
        <aside className="member-sidebar">
          <button type="button" className="member-sidebar-brand" onClick={() => setPage('home')} aria-label="PustakaIn beranda anggota">
            <span className="member-sidebar-brand-icon"><BookOpen size={24} /></span>
            <span><strong>Pustaka<span>In</span></strong><small>Tekan, Bicara, Temukan Buku</small></span>
          </button>
          <nav className="member-sidebar-nav" aria-label="Navigasi anggota">
            <span className="member-sidebar-heading">MENU ANGGOTA</span>
            {navigation.map(({ id, label, icon: Icon }) => (
              <button type="button" key={id} className={activeNav === id ? 'active' : ''} aria-current={activeNav === id ? 'page' : undefined} onClick={() => navTo(id)}>
                <Icon size={19} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="member-sidebar-account-wrap">
            {sidebarAccountMenuOpen && <div className="member-account-menu member-sidebar-account-menu" role="menu">
              <button type="button" role="menuitem" onClick={openProfileSettings}><Settings size={16} /> Pengaturan</button>
              <button type="button" role="menuitem" onClick={() => { setSidebarAccountMenuOpen(false); setLogoutConfirmOpen(true) }}><LogOut size={16} /> Keluar</button>
            </div>}
            <button type="button" className={`member-sidebar-account ${sidebarAccountMenuOpen ? 'is-open' : ''}`} aria-haspopup="menu" aria-expanded={sidebarAccountMenuOpen} onClick={() => { setTopbarAccountMenuOpen(false); setSidebarAccountMenuOpen((open) => !open) }}>
              <span className="member-sidebar-avatar">{memberName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span>
              <span><strong>{memberName}</strong><small>{memberRole}</small></span>
              <ChevronDown size={16} />
            </button>
          </div>
        </aside>
      )}
      <main className="main-panel">
        <header className={`topbar ${page === 'home' ? 'member-dashboard-topbar' : ''}`}>
          <div className="topbar-heading">
            <button type="button" className="app-brand" onClick={() => setPage('home')} aria-label="Kembali ke beranda PustakaIn">
              <span className="app-brand-icon"><BookOpen size={29} /></span>
              <span className="app-brand-copy"><strong>PustakaIn</strong><small>Membaca, Menambah Ilmu</small></span>
            </button>
          </div>
          <div className="topbar-actions">
            {page === 'home' && (
              <form className="top-search member-top-search" role="search" onSubmit={(event) => { event.preventDefault(); search() }}>
                <Search size={17} aria-hidden="true" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari buku atau penulis..." aria-label="Cari buku atau penulis" />
                <button type="submit" aria-label="Cari"><ArrowRight size={16} /></button>
              </form>
            )}
            {page === 'home' ? (
              <div className="member-notification-control">
                <button
                  type="button"
                  className="notification-button"
                  aria-label="Notifikasi"
                  aria-expanded={notificationsOpen}
                  aria-haspopup="dialog"
                  onClick={() => setNotificationsOpen((open) => !open)}
                >
                  <Bell size={19} />
                </button>
                {notificationsOpen && (
                  <div className="member-notification-popover" role="dialog" aria-label="Notifikasi">
                    <strong>Notifikasi</strong>
                    <p>Belum ada notifikasi baru.</p>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className="notification-button" aria-label="Notifikasi"><Bell size={19} /><i /></button>
            )}
            {page === 'home' && (
              <>
                <span className="topbar-divider member-topbar-divider" aria-hidden="true" />
                <div className="member-top-account-wrap">
                  <button type="button" className={`top-account member-top-account ${topbarAccountMenuOpen ? 'is-open' : ''}`} aria-label={`Akun ${memberName}, ${memberRole}`} aria-haspopup="menu" aria-expanded={topbarAccountMenuOpen} onClick={() => { setSidebarAccountMenuOpen(false); setTopbarAccountMenuOpen((open) => !open) }}>
                    <span className="member-sidebar-avatar">{memberName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span>
                    <span><strong>{memberName}</strong><small>{memberRole}</small></span>
                    <ChevronDown size={16} />
                  </button>
                  {topbarAccountMenuOpen && <div className="member-account-menu member-top-account-menu" role="menu">
                    <button type="button" role="menuitem" onClick={openProfileSettings}><Settings size={16} /> Pengaturan</button>
                    <button type="button" role="menuitem" onClick={() => { setTopbarAccountMenuOpen(false); setLogoutConfirmOpen(true) }}><LogOut size={16} /> Keluar</button>
                  </div>}
                </div>
              </>
            )}
          </div>
        </header>

        <div className={`page-content ${page === 'home' ? 'home-content' : ''} ${page === 'detail' ? 'detail-content' : ''}`}>
          {page === 'welcome' && <WelcomePage onSelect={selectUserCategory} />}
          {page === 'home' && <HomePage books={books} favorites={favoriteBooks} loans={loanRecords} memberName={memberName} setPage={setPage} onOpen={openBook} />}
          {page === 'search' && <SearchPage query={query} setQuery={setQuery} onSearch={search} results={searchResults} filter={filter} setFilter={setFilter} onOpen={openBook} />}
          {page === 'voice' && <VoicePage listening={listening} setListening={setListening} onSearch={search} />}
          {page === 'detail' && <DetailPage book={selectedBook} favorite={selectedIsFavorite} onFavorite={toggleFavorite} setPage={setPage} />}
          {page === 'borrower' && <BorrowerIdentityPage book={selectedBook} category={userCategory} onBack={() => setPage('detail')} onContinue={continueBorrowing} />}
          {page === 'borrow-success' && <BorrowSuccessPage book={selectedBook} identity={borrowerIdentity} onHome={() => setPage('home')} />}
          {page === 'recommendations' && <RecommendationsPage onOpen={openBook} />}
          {page === 'location' && <LocationPage book={selectedBook} />}
          {page === 'history' && <HistoryPage entries={history} onSearch={search} onClear={() => setHistory([])} />}
          {page === 'loans' && <HistoryPage entries={history} onSearch={search} onClear={() => setHistory([])} initialActivityMode="Riwayat Peminjaman" />}
          {page === 'favorites' && <FavoritesPage favorites={favoriteBooks} onOpen={openBook} />}
          {page === 'profile' && <ProfilePage favorites={favoriteBooks} onOpen={openBook} />}
          {page === 'guide' && <BorrowingGuidePage />}
          {page === 'members' && <MemberRegistrationQrPage onRegister={() => setPage('registration')} />}
          {page === 'registration' && <PublicMemberRegistrationPage />}
        </div>
      </main>

      {page !== 'welcome' && page !== 'registration' && (
        <nav className="mobile-nav" aria-label="Navigasi bawah">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={activeNav === id ? 'active' : ''} onClick={() => navTo(id)}><Icon size={20} /><span>{label}</span></button>
          ))}
        </nav>
      )}
      {logoutConfirmOpen && (
        <div className="member-logout-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutConfirmOpen(false) }}>
          <section className="member-logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="member-logout-title" aria-describedby="member-logout-description">
            <span className="member-logout-icon"><AlertTriangle size={23} /></span>
            <h2 id="member-logout-title">Konfirmasi Keluar</h2>
            <p id="member-logout-description">Apakah Anda yakin ingin keluar dari akun anggota?</p>
            <div>
              <button type="button" className="member-logout-cancel" onClick={() => setLogoutConfirmOpen(false)}>Batal</button>
              <button type="button" className="member-logout-confirm" onClick={signOut}><LogOut size={15} /> Ya, Keluar</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function WelcomePage({ onSelect }: { onSelect: (category: UserCategory) => void }) {
  return (
    <section className="welcome-screen">
      <div className="welcome-inner">
        <div className="welcome-intro">
          <span className="welcome-overline"><BookOpen size={14} /> RUANG BACA DIGITALMU</span>
          <h2>Selamat <span>Datang!</span></h2>
          <p>Silahkan pilih kategori pengguna<br className="mobile-break" /> untuk melanjutkan</p>
        </div>
        <div className="welcome-options">
          <button type="button" className="welcome-option" onClick={() => onSelect('visitor')}>
            <span className="welcome-option-icon"><BookOpen size={22} /></span>
            <span className="welcome-option-copy"><strong>Cari Buku, Penulis<br className="mobile-break" /> atau Kategori</strong><small>Untuk semua pengunjung</small></span>
            <span className="welcome-option-arrow"><ArrowRight size={19} /></span>
          </button>
          <button type="button" className="welcome-option" onClick={() => onSelect('student')}>
            <span className="welcome-option-icon"><UsersRound size={23} /></span>
            <span className="welcome-option-copy"><strong>Murid dari<br className="mobile-break" /> SMK PGRI Wlingi</strong><small>Akses khusus siswa/i</small></span>
            <span className="welcome-option-arrow"><ArrowRight size={19} /></span>
          </button>
        </div>
        <div className="welcome-decoration" aria-hidden="true">
          <div className="welcome-decoration-book decoration-back" />
          <div className="welcome-decoration-book decoration-front"><BookOpen size={39} /></div>
          <span>✦</span>
        </div>
      </div>
    </section>
  )
}

function HomePage({ books: collectionBooks, favorites, loans, memberName, setPage, onOpen }: {
  books: Book[]
  favorites: Book[]
  loans: LoanRecord[]
  memberName: string
  setPage: (page: Page) => void
  onOpen: (book: Book) => void
}) {
  const availableCopies = collectionBooks.reduce((total, book) => total + book.stock, 0)
  const latestLoans = loans.slice()
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
    .slice(0, 4)
  const stats: { label: string; value: number; icon: LucideIcon; tone: string; destination: Page }[] = [
    { label: 'Koleksi Buku', value: collectionBooks.length, icon: BookOpen, tone: 'blue', destination: 'search' },
    { label: 'Buku Tersedia', value: availableCopies, icon: UsersRound, tone: 'cyan', destination: 'search' },
    { label: 'Peminjaman Saya', value: loans.length, icon: CalendarDays, tone: 'purple', destination: 'loans' },
    { label: 'Buku Favorit', value: favorites.length, icon: Heart, tone: 'amber', destination: 'favorites' },
  ]

  return (
    <div className="member-dashboard">
      <section className="member-dashboard-greeting">
        <div className="member-dashboard-greeting-copy">
          <span className="overline">DASHBOARD ANGGOTA</span>
          <h1>Halo, {memberName}! <span aria-hidden="true">👋</span></h1>
          <p>Selamat datang di Perpustakaan PustakaIn. Semoga harimu penuh ilmu dan inspirasi!</p>
          <span className="member-dashboard-shortcuts">
            <button type="button" onClick={() => setPage('voice')}><Mic size={14} /> Pencarian Suara</button>
            <button type="button" onClick={() => setPage('guide')}><FileText size={14} /> Panduan</button>
          </span>
        </div>
      </section>

      <section className="member-dashboard-stats" aria-label="Ringkasan anggota">
        {stats.map(({ label, value, icon: Icon, tone, destination }) => (
          <button type="button" className="member-dashboard-stat" key={label} onClick={() => setPage(destination)}>
            <span className={`member-dashboard-stat-icon ${tone}`}><Icon size={22} /></span>
            <span><strong>{value.toLocaleString('id-ID')}</strong><small>{label}</small></span>
          </button>
        ))}
      </section>

      <div className="member-dashboard-grid">
        <div className="member-dashboard-main-column">
          <section className="member-dashboard-card member-dashboard-books">
            <div className="member-dashboard-card-heading">
              <h2><Bookmark size={20} /> Buku Terbaru</h2>
              <button type="button" onClick={() => setPage('search')}>Lihat Semua <ArrowRight size={15} /></button>
            </div>
            <div className="member-dashboard-book-grid">
              {collectionBooks.slice(0, 4).map((book) => (
                <button type="button" className="member-dashboard-book-card" key={book.id} onClick={() => onOpen(book)}>
                  <img src={book.image} alt="" loading="lazy" />
                  <strong>{book.title}</strong>
                  <small>{book.author}</small>
                  <span>{book.category}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="member-dashboard-card member-dashboard-favorites">
            <div className="member-dashboard-card-heading">
              <h2><Heart size={20} /> Buku Favorit Anda</h2>
              <button type="button" onClick={() => setPage('favorites')}>Lihat Semua <ArrowRight size={15} /></button>
            </div>
            {favorites.length ? (
              <div className="member-dashboard-favorite-list">
                {favorites.slice(0, 5).map((book) => (
                  <button type="button" className="member-dashboard-favorite-book" key={book.id} onClick={() => onOpen(book)}>
                    <img src={book.image} alt="" loading="lazy" />
                    <span><strong>{book.title}</strong><small>{book.author}</small></span>
                    <Heart size={18} fill="currentColor" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="member-dashboard-empty-favorite">Belum ada buku favorit. Simpan buku dari katalog untuk melihatnya di sini.</p>
            )}
          </section>
        </div>

        <div className="member-dashboard-side-column">
          <section className="member-dashboard-card member-dashboard-last-loan">
            <div className="member-dashboard-card-heading">
              <h2><History size={20} /> Peminjaman Terakhir</h2>
            </div>
            {latestLoans.length ? (
              <div className="member-dashboard-loan-content">
                <div className="member-dashboard-loan-list">
                  {latestLoans.map((loan) => {
                    const loanBook = collectionBooks.find((book) => book.id === loan.bookId)
                    const loanDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(loan.createdAt))
                    return (
                      <article className="member-dashboard-loan-book" key={loan.transactionNumber}>
                        {loanBook
                          ? <img src={loanBook.image} alt="" loading="lazy" />
                          : <span className="member-dashboard-loan-cover"><BookOpen size={19} /></span>}
                        <div>
                          <strong>{loanBook?.title ?? 'Buku perpustakaan'}</strong>
                          {loanBook && <small>{loanBook.author}</small>}
                          <small className="member-dashboard-loan-date"><CalendarDays size={13} /> Diajukan {loanDate}</small>
                          <span className="member-dashboard-loan-status">{loan.status}</span>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <button type="button" className="member-dashboard-detail-button" onClick={() => setPage('loans')}>Lihat Detail <ArrowRight size={16} /></button>
              </div>
            ) : (
              <div className="member-dashboard-no-loan">
                <span><BookOpen size={24} /></span>
                <p>Belum ada peminjaman buku.</p>
                <button type="button" onClick={() => setPage('search')}>Jelajahi katalog <ArrowRight size={14} /></button>
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  )
}

function MemberRegistrationQrPage({ onRegister }: { onRegister: () => void }) {
  const registrationUrl = `${window.location.origin}${pagePaths.registration}`

  return (
    <div className="standard-page registration-qr-page">
      <div className="registration-qr-heading">
        <span className="registration-qr-icon"><QrCode size={22} /></span>
        <span className="overline">GABUNG KOMUNITAS PUSTAKAIN</span>
        <h2>Daftar Anggota</h2>
        <p>Satu formulir untuk semua jenis anggota. Pindai QR ini menggunakan kamera HP untuk memulai pendaftaran.</p>
      </div>
      <section className="registration-qr-card">
        <div className="registration-qr-code"><QRCodeSVG value={registrationUrl} size={220} level="Q" title="QR code formulir pendaftaran anggota PustakaIn" /></div>
        <div className="registration-qr-copy">
          <span className="registration-step">01 · PINDAI QR</span>
          <h3>Mulai dari ponselmu</h3>
          <p>QR code ini membuka formulir pendaftaran PustakaIn. Isi identitas dengan benar, lalu kirim untuk ditinjau pustakawan.</p>
          <button type="button" className="primary-button" onClick={onRegister}>Buka Formulir Pendaftaran <ArrowRight size={16} /></button>
        </div>
      </section>
      <div className="registration-qr-note"><Check size={17} /><span>Data digunakan untuk proses verifikasi dan keanggotaan aktif setelah disetujui pustakawan.</span></div>
    </div>
  )
}

type RegistrationFormValues = {
  name: string
  identity_number: string
  gender: string
  date_of_birth: string
  user_type: string
  institution: string
  class_or_job: string
  phone: string
  email: string
  address: string
}

function PublicMemberRegistrationPage() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [maxBirthDate] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  })

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    const form = event.currentTarget
    const formData = new FormData(form)
    const values: RegistrationFormValues = {
      name: String(formData.get('name') ?? ''),
      identity_number: String(formData.get('identity_number') ?? ''),
      gender: String(formData.get('gender') ?? ''),
      date_of_birth: String(formData.get('date_of_birth') ?? ''),
      user_type: String(formData.get('user_type') ?? ''),
      institution: String(formData.get('institution') ?? ''),
      class_or_job: String(formData.get('class_or_job') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? ''),
      address: String(formData.get('address') ?? ''),
    }

    try {
      const response = await apiRequest<{ data: { reference: string } }>('/member-registrations', {
        method: 'POST',
        body: JSON.stringify(values),
      })
      setReference(response.data.reference)
      form.reset()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Pendaftaran tidak berhasil dikirim.')
    } finally {
      setSubmitting(false)
    }
  }

  if (reference) {
    return (
      <section className="standard-page registration-result-page">
        <div className="registration-result-card">
          <span className="registration-result-icon"><Check size={27} /></span>
          <span className="overline">PENDAFTARAN TERKIRIM</span>
          <h1>Terima kasih sudah mendaftar!</h1>
          <p>Data Anda tersimpan dan sedang menunggu verifikasi pustakawan.</p>
          <strong className="registration-reference">Nomor pendaftaran: {reference}</strong>
          <small>Informasi hasil verifikasi akan dikirim ke alamat email yang Anda cantumkan.</small>
        </div>
      </section>
    )
  }

  return (
    <div className="standard-page public-registration-page">
      <div className="registration-form-heading">
        <span className="overline">KOMUNITAS PUSTAKAIN</span>
        <h1>Formulir Pendaftaran Anggota</h1>
        <p>Lengkapi data di bawah ini. Kolom bertanda <b>*</b> wajib diisi.</p>
      </div>
      <form className="public-registration-form" onSubmit={submitRegistration}>
        <div className="registration-form-grid">
          <label><span>Nama lengkap <b>*</b></span><input name="name" required maxLength={160} autoComplete="name" placeholder="Nama sesuai identitas" /></label>
          <label><span>NIK / NIS / NIP <b>*</b></span><input name="identity_number" required maxLength={32} placeholder="Nomor identitas" /></label>
          <label><span>Jenis kelamin <b>*</b></span><select name="gender" required defaultValue=""><option value="" disabled>Pilih jenis kelamin</option><option>Laki-laki</option><option>Perempuan</option></select></label>
          <label><span>Tanggal lahir <b>*</b></span><input name="date_of_birth" required type="date" max={maxBirthDate} /></label>
          <label><span>Jenis pengguna <b>*</b></span><select name="user_type" required defaultValue=""><option value="" disabled>Pilih jenis pengguna</option><option>Siswa</option><option>Guru</option><option>Staf</option><option>Mahasiswa</option><option>Umum</option></select></label>
          <label><span>Asal sekolah / instansi</span><input name="institution" maxLength={180} placeholder="Opsional" /></label>
          <label><span>Kelas / pekerjaan</span><input name="class_or_job" maxLength={120} placeholder="Opsional" /></label>
          <label><span>Nomor telepon <b>*</b></span><input name="phone" required type="tel" maxLength={24} autoComplete="tel" placeholder="08xxxxxxxxxx" /></label>
          <label><span>Email <b>*</b></span><input name="email" required type="email" maxLength={254} autoComplete="email" placeholder="nama@email.com" /></label>
          <label className="registration-address-field"><span>Alamat <b>*</b></span><textarea name="address" required maxLength={2000} rows={3} autoComplete="street-address" placeholder="Alamat lengkap" /></label>
        </div>
        {error && <p className="registration-form-error" role="alert">{error}</p>}
        <div className="registration-form-footer">
          <p>Dengan mengirim formulir, data Anda akan ditinjau oleh pustakawan sebelum keanggotaan disetujui.</p>
          <button type="submit" className="primary-button" disabled={submitting}>{submitting ? 'Mengirim...' : 'Ajukan Pendaftaran'} <ArrowRight size={16} /></button>
        </div>
      </form>
    </div>
  )
}

function BorrowSuccessPage({ book, identity, onHome }: {
  book: Book
  identity: LoanRecord | null
  onHome: () => void
}) {
  const loanDate = identity
    ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(identity.createdAt))
    : ''
  const identityLabel = identity?.category === 'student'
    ? `NIS ${identity.nis ?? '-'} · Kelas ${identity.studentClass ?? '-'}`
    : `${identity?.identityNumber ?? '-'} · ${identity?.schoolOrigin ?? '-'}`

  return (
    <section className="borrow-success-page">
      <div className="borrow-success-card">
        <span className="borrow-success-confetti" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
        <span className="borrow-success-icon"><Check size={34} /></span>
        <span className="borrow-success-book" aria-hidden="true"><BookOpen size={58} /></span>
        <h1>Peminjaman Berhasil!</h1>
        <p>Buku berhasil dipinjam.<br />Silakan cek riwayat peminjaman Anda.</p>
        {identity && <div className="borrow-success-summary"><small>Judul Buku</small><strong>{book.title}</strong><span>{identity.quantity} buku dipinjam</span></div>}
        {identity && (
          <div className="loan-print-proof">
            <div className="loan-print-header">
              <span>PustakaIn</span>
              <small>Membaca, Menambah Ilmu</small>
            </div>
            <h2>Bukti Peminjaman</h2>
            <div className="loan-print-meta">
              <span>Nomor Transaksi</span><strong>{identity.transactionNumber}</strong>
              <span>Tanggal Peminjaman</span><strong>{loanDate}</strong>
            </div>
            <div className="loan-print-details">
              <div><span>Nama Peminjam</span><strong>{identity.name}</strong></div>
              <div><span>Identitas Peminjam</span><strong>{identityLabel}</strong></div>
              <div><span>Judul Buku</span><strong>{book.title}</strong></div>
              <div><span>Jumlah Buku</span><strong>{identity.quantity} buku</strong></div>
            </div>
            <p className="loan-print-note">Simpan bukti ini sebagai referensi peminjaman buku.</p>
            <div className="loan-print-signature">
              <span>Petugas PustakaIn</span>
              <b>(____________________)</b>
            </div>
          </div>
        )}
        <div className="borrow-success-actions">
          <button type="button" className="borrow-print-button" onClick={() => window.print()}><Printer size={18} /> Cetak Bukti Peminjaman</button>
          <button type="button" className="borrow-home-button" onClick={onHome}>Kembali ke Beranda</button>
        </div>
      </div>
    </section>
  )
}

function BorrowingGuidePage() {
  const steps = [
    { number: 1, title: 'Pilih Buku', description: 'Cari buku yang ingin Anda pinjam melalui menu pencarian atau lihat koleksi yang tersedia.' },
    { number: 2, title: 'Isi Identitas Peminjam', description: 'Lengkapi data diri sesuai kategori peminjam, baik dari dalam sekolah maupun luar sekolah.' },
    { number: 3, title: 'Tentukan Jumlah Buku', description: 'Pilih berapa buku yang ingin dipinjam sesuai stok dan ketentuan.' },
    { number: 4, title: 'Konfirmasi Peminjaman', description: 'Periksa kembali data Anda, lalu klik tombol Lanjutkan untuk menyelesaikan proses.' },
    { number: 5, title: 'Selesai!', description: 'Ikuti informasi peminjaman dan jangan lupa mengembalikan buku sesuai tanggal yang ditentukan.' },
  ]

  return (
    <section className="borrowing-guide-page">
      <header className="borrowing-guide-header">
        <span><BookOpen size={42} /></span>
        <h1>Panduan Peminjaman</h1>
        <p>Ikuti langkah-langkah berikut untuk meminjam buku dengan mudah!</p>
      </header>
      <div className="borrowing-guide-card">
        <div className="borrowing-guide-steps">
          {steps.map(({ number, title, description }) => (
            <article className="borrowing-guide-step" key={number}>
              <span className="borrowing-guide-number">{number}</span>
              <div><h2>{title}</h2><p>{description}</p></div>
            </article>
          ))}
        </div>
        <aside className="borrowing-guide-illustration" aria-hidden="true">
          <span className="borrowing-guide-bubble">Mudah, cepat,<br />dan tepat!</span>
          <img className="borrowing-guide-girl" src={borrowingGuideGirl} alt="" />
        </aside>
      </div>
    </section>
  )
}

function BookSection({ title, subtitle, action, books: sectionBooks, onOpen }: {
  title: string
  subtitle: string
  action: () => void
  books: Book[]
  onOpen: (book: Book) => void
}) {
  return (
    <section className="book-section">
      <div className="section-heading"><div><h2>{title}</h2><p>{subtitle}</p></div><button type="button" className="text-button" onClick={action}>Lihat Semua <ArrowRight size={15} /></button></div>
      <div className="book-grid">{sectionBooks.map((book) => <BookCard key={book.id} book={book} onOpen={onOpen} />)}</div>
    </section>
  )
}

function SearchPage({ query, setQuery, onSearch, results, filter, setFilter, onOpen }: {
  query: string
  setQuery: (value: string) => void
  onSearch: (value?: string) => void
  results: Book[]
  filter: Filter
  setFilter: (filter: Filter) => void
  onOpen: (book: Book) => void
}) {
  const filters: Filter[] = ['Semua', 'Buku', 'Penulis', 'Kategori']
  return (
    <div className="standard-page search-page">
      <label className="mobile-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') onSearch() }} placeholder="Cari buku..." /><button type="button" onClick={() => onSearch()} aria-label="Cari"><ArrowRight size={16} /></button></label>
      <div className="result-heading"><div><span className="overline">KOLEKSI PUSTAKAIN</span><h2>Hasil Pencarian</h2><p>{query ? <>Menampilkan hasil untuk <strong>“{query}”</strong></> : 'Jelajahi semua koleksi buku kami'}</p></div><span className="result-count">{results.length} buku ditemukan</span></div>
      <div className="filter-bar"><span className="filter-label"><SlidersHorizontal size={15} /> Filter:</span>{filters.map((item) => <button type="button" key={item} className={`filter-chip ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}</div>
      {results.length ? <div className="results-list">{results.map((book) => (
        <button type="button" key={book.id} className="result-card" onClick={() => onOpen(book)}>
          <BookCover book={book} />
          <span className="result-copy"><strong>{book.title}</strong><small>{book.author}</small><span className="result-category">{book.category} <i /> {book.genre}</span><Availability stock={book.stock} /><span className="shelf-text"><MapPin size={13} /> Rak {book.shelf}</span></span>
          <ChevronRight className="result-chevron" size={19} />
        </button>
      ))}</div> : <div className="empty-state"><span><Search size={22} /></span><h3>Buku belum ditemukan</h3><p>Coba kata kunci atau filter yang berbeda.</p><button type="button" onClick={() => onSearch('')}>Lihat semua buku</button></div>}
    </div>
  )
}

function VoicePage({ listening, setListening, onSearch }: { listening: boolean; setListening: (value: boolean) => void; onSearch: (value?: string) => void }) {
  return (
    <div className="voice-page">
      <div className="voice-page-heading"><span className="overline"><Mic size={13} /> CARI BUKU DENGAN SUARA</span><h1>Pencarian Suara</h1></div>
      <div className={`voice-orbit ${listening ? 'is-listening' : ''}`}><span className="voice-ring ring-outer" /><span className="voice-ring ring-inner" /><button type="button" className="mic-button" onClick={() => setListening(!listening)} aria-label={listening ? 'Hentikan mikrofon' : 'Mulai pencarian suara'}><Mic size={37} /></button></div>
      <h2>{listening ? 'Mendengarkan...' : 'Tap untuk berbicara'}</h2>
      <p>{listening ? 'Ucapkan judul buku, penulis, atau kategori.' : <>Ucapkan judul buku, penulis,<br />atau kategori</>}</p>
      <button type="button" className={`listening-status ${listening ? 'active' : ''}`} onClick={() => listening ? onSearch('sejarah') : setListening(true)}><AudioLines size={19} /><span>{listening ? 'Mendengarkan... (tap untuk coba “sejarah”)' : 'Tekan untuk mulai mencari'}</span></button>
      <small className="voice-example">Contoh: “Buku tentang sejarah Indonesia”</small>
    </div>
  )
}

function DetailPage({ book, favorite, onFavorite, setPage }: { book: Book; favorite: boolean; onFavorite: () => void; setPage: (page: Page) => void }) {
  return (
    <div className="standard-page detail-page">
      <button type="button" className="detail-back" onClick={() => setPage('home')}><ArrowLeft size={18} /> Detail Buku</button>
      <section className="detail-card">
        <div className="detail-cover-wrap"><BookCover book={book} className="large-cover" /><span className="cover-audio"><AudioLines size={16} /></span></div>
        <div className="detail-info">
          <div className="detail-breadcrumb"><Home size={15} /><ChevronRight size={13} /><span>{book.category}</span><ChevronRight size={13} /><span>{book.genre}</span></div>
          <h3>{book.title}</h3><p className="detail-author">oleh <strong>{book.author}</strong></p><Availability stock={book.stock} />
          <div className="metadata-grid">
            <div><BookOpen size={19} /><span><small>Penerbit</small><strong>{book.publisher}</strong></span></div>
            <div><CalendarDays size={19} /><span><small>Tahun Terbit</small><strong>{book.year}</strong></span></div>
            <div><Barcode size={19} /><span><small>ISBN</small><strong>{book.isbn}</strong></span></div>
            <div><Tag size={19} /><span><small>Kategori</small><strong>{book.category}</strong></span></div>
          </div>
          <div className="book-description"><h4><FileText size={18} /> Deskripsi</h4><p>{book.description}</p></div>
          <button type="button" className="location-strip" onClick={() => setPage('location')}><span><MapPin size={19} /></span><span><strong>Lokasi Rak</strong><small>Rak {book.shelf} · {book.floor}</small></span><ChevronRight size={17} /></button>
          <div className="detail-buttons"><button type="button" className="borrow-button" onClick={() => setPage('borrower')}>Pinjam Buku</button><button type="button" className="primary-button" onClick={onFavorite}>{favorite ? <Check size={17} /> : <Bookmark size={17} />}{favorite ? 'Tersimpan di Favorit' : 'Tambah ke Favorit'}</button><button type="button" className="secondary-button" onClick={() => setPage('location')}><MapPin size={17} /> Lokasi Rak</button></div>
        </div>
      </section>
    </div>
  )
}

function BorrowerIdentityPage({ book, category, onBack, onContinue }: {
  book: Book
  category: UserCategory
  onBack: () => void
  onContinue: (identity: BorrowerIdentity) => void
}) {
  const [name, setName] = useState('')
  const [nis, setNis] = useState('')
  const [studentClass, setStudentClass] = useState('')
  const [identityNumber, setIdentityNumber] = useState('')
  const [schoolOrigin, setSchoolOrigin] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    setErrors({})
    setCompleted(false)
    setNis('')
    setStudentClass('')
    setIdentityNumber('')
    setSchoolOrigin('')
  }, [category])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!name.trim()) nextErrors.name = 'Nama peminjam wajib diisi.'
    if (category === 'student') {
      if (!nis.trim()) nextErrors.nis = 'NIS wajib diisi untuk siswa/i SMK PGRI Wlingi.'
      if (!studentClass.trim()) nextErrors.studentClass = 'Kelas wajib diisi untuk siswa/i SMK PGRI Wlingi.'
    } else {
      if (!identityNumber.trim()) nextErrors.identityNumber = 'Nomor identitas wajib diisi.'
      if (!schoolOrigin.trim()) nextErrors.schoolOrigin = 'Asal instansi/sekolah wajib diisi.'
    }
    if (quantity < 1 || quantity > book.stock) nextErrors.quantity = `Jumlah buku harus antara 1 dan ${book.stock}.`
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setCompleted(false)
      return
    }

    const identity: BorrowerIdentity = category === 'student'
      ? { category, name: name.trim(), nis: nis.trim(), studentClass: studentClass.trim(), quantity, bookId: book.id }
      : { category, name: name.trim(), identityNumber: identityNumber.trim(), schoolOrigin: schoolOrigin.trim(), quantity, bookId: book.id }
    onContinue(identity)
    setCompleted(true)
  }

  return (
    <div className="standard-page borrower-page">
      <div className="borrower-decoration borrower-decoration-left" aria-hidden="true"><BookOpen size={86} /></div>
      <div className="borrower-decoration borrower-decoration-right" aria-hidden="true"><BookOpen size={92} /></div>
      <button type="button" className="borrower-back" onClick={onBack}><ArrowLeft size={18} /> Kembali</button>
      <header className="borrower-header">
        <span className="borrower-header-icon"><BookOpen size={42} /></span>
        <h1 className="borrower-title">Identitas Peminjam</h1>
        <p>Lengkapi identitas Anda untuk melanjutkan proses peminjaman buku.</p>
      </header>
      <section className="borrower-book-info">
        <div className="borrower-book-art" aria-hidden="true"><BookOpen size={48} /><span /><span /></div>
        <div className="borrower-book-copy">
          <small>Buku Pilihan Anda</small>
          <strong>{book.title}</strong>
          <span className="borrower-book-isbn">ISBN {book.isbn}</span>
          <em>Stok tersedia: {book.stock} buku</em>
        </div>
      </section>
      <form className="borrower-form" onSubmit={submit} noValidate>
        <div className="borrower-form-heading">
          <span><UserRound size={22} /></span>
          <h2>Form Identitas Peminjam</h2>
        </div>
        <div className="borrower-fields">
          <label>
            Nama Lengkap
            <input name="borrowerName" value={name} onChange={(event) => setName(event.target.value)} placeholder="Masukkan nama lengkap" autoComplete="name" required aria-invalid={Boolean(errors.name)} />
            {errors.name && <small className="form-error">{errors.name}</small>}
          </label>
          {category === 'student' ? (
            <>
              <label>NIS<input name="nis" value={nis} onChange={(event) => setNis(event.target.value)} placeholder="Masukkan NIS" inputMode="numeric" required aria-invalid={Boolean(errors.nis)} />{errors.nis && <small className="form-error">{errors.nis}</small>}</label>
              <label>Kelas<input name="studentClass" value={studentClass} onChange={(event) => setStudentClass(event.target.value)} placeholder="Contoh: X RPL 1" required aria-invalid={Boolean(errors.studentClass)} />{errors.studentClass && <small className="form-error">{errors.studentClass}</small>}</label>
            </>
          ) : (
            <>
              <label>Nomor Identitas (KTP / Kartu Pelajar)<input name="identityNumber" value={identityNumber} onChange={(event) => setIdentityNumber(event.target.value)} placeholder="Masukkan nomor identitas" required aria-invalid={Boolean(errors.identityNumber)} />{errors.identityNumber && <small className="form-error">{errors.identityNumber}</small>}</label>
              <label>Asal Instansi/Sekolah<input name="schoolOrigin" value={schoolOrigin} onChange={(event) => setSchoolOrigin(event.target.value)} placeholder="Masukkan asal instansi/sekolah" required aria-invalid={Boolean(errors.schoolOrigin)} />{errors.schoolOrigin && <small className="form-error">{errors.schoolOrigin}</small>}</label>
            </>
          )}
        </div>
        <div className="borrower-quantity">
          <div><strong>Jumlah Buku<br />yang Dipinjam</strong></div>
          <div className="quantity-control">
            <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1} aria-label="Kurangi jumlah buku"><Minus size={19} /></button>
            <output aria-live="polite">{quantity}</output>
            <button type="button" onClick={() => setQuantity((current) => Math.min(book.stock, current + 1))} disabled={quantity >= book.stock} aria-label="Tambah jumlah buku"><Plus size={19} /></button>
          </div>
          {errors.quantity && <small className="form-error">{errors.quantity}</small>}
        </div>
        {completed && <p className="borrower-success" role="status">Identitas peminjam telah dilengkapi dan siap dilanjutkan.</p>}
        <button type="submit" className="borrower-submit">Lanjutkan <ArrowRight size={18} /></button>
      </form>
    </div>
  )
}

function RecommendationsPage({ onOpen }: { onOpen: (book: Book) => void }) {
  return <div className="standard-page"><div className="result-heading"><div><span className="overline"><Sparkles size={13} /> PILIHAN UNTUKMU</span><h2>Rekomendasi Buku</h2><p>Buku serupa dengan pencarian dan minatmu.</p></div></div><div className="recommendation-grid">{books.map((book) => <BookCard key={book.id} book={book} onOpen={onOpen} />)}</div></div>
}

function LocationPage({ book }: { book: Book }) {
  return (
    <div className="standard-page location-page">
      <div className="result-heading"><div><span className="overline">PETA PERPUSTAKAAN</span><h2>Petunjuk Lokasi Rak</h2><p>Ikuti petunjuk untuk menemukan buku pilihanmu.</p></div></div>
      <div className="location-layout">
        <div className="library-map"><span className="map-floor">LANTAI 1 <small>AREA KOLEKSI</small></span><span className="map-room room-a" /><span className="map-room room-b" /><span className="map-room room-c" /><span className="map-shelf shelf-a" /><span className="map-shelf shelf-b" /><span className="map-shelf shelf-c" /><span className="map-shelf shelf-d" /><span className="map-shelf shelf-target"><b>Rak {book.shelf}</b></span><span className="map-route" /><MapPin className="map-pin" size={31} fill="currentColor" /><span className="map-entry">PINTU MASUK</span></div>
        <aside className="location-info"><span className="location-info-icon"><MapPin size={21} /></span><span className="overline">LOKASI BUKU</span><h3>Rak {book.shelf}</h3><p>{book.floor}, Ruang Koleksi Utama</p><hr /><strong>{book.title}</strong><div className="location-tip"><Sparkles size={16} /><span><b>Tips menemukan buku</b><small>Ikuti penanda biru pada denah. Rak buku disusun berdasarkan kategori dan kode rak.</small></span></div></aside>
      </div>
    </div>
  )
}

function HistoryPage({ entries: allEntries, onSearch, onClear, initialActivityMode = 'Riwayat Pencarian' }: {
  entries: typeof searchHistory
  onSearch: (value?: string) => void
  onClear: () => void
  initialActivityMode?: 'Riwayat Pencarian' | 'Riwayat Peminjaman'
}) {
  const [mode, setMode] = useState('Semua')
  const [activityMode, setActivityMode] = useState(initialActivityMode)
  const [loanMode, setLoanMode] = useState('Semua')
  const [loanRecords] = useState<LoanRecord[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('pustakain-loan-requests') ?? '[]') as LoanRecord[]
      return Array.isArray(stored) ? stored : []
    } catch {
      return []
    }
  })
  const entries = allEntries.filter((item) => mode === 'Semua' || item.type === mode)
  const loanEntries = loanRecords.filter((record) => {
    if (loanMode === 'Semua') return true
    const status = record.status === 'Dikembalikan' ? 'Dikembalikan' : 'Dipinjam'
    return status === loanMode
  })

  return (
    <div className="standard-page history-page">
      <div className="result-heading">
        <div><span className="overline">AKTIVITAS TERAKHIR</span><h2>{activityMode === 'Riwayat Peminjaman' ? 'Peminjaman Saya' : 'Riwayat Aktivitas'}</h2><p>Temukan kembali pencarian dan peminjaman buku Anda.</p></div>
        {activityMode === 'Riwayat Pencarian' && (
          <div className="history-heading-actions">
            <select className="history-filter" aria-label="Filter riwayat pencarian" value={mode} onChange={(event) => setMode(event.target.value)}>
              <option value="Semua">Semua</option>
              <option value="Suara">Suara</option>
              <option value="Ketik">Ketik</option>
            </select>
            {allEntries.length > 0 && <button type="button" className="clear-history" onClick={onClear}>Hapus riwayat</button>}
          </div>
        )}
      </div>
      <div className="history-activity-tabs" role="tablist" aria-label="Jenis riwayat">
        {(['Riwayat Pencarian', 'Riwayat Peminjaman'] as const).map((value) => (
          <button type="button" role="tab" aria-selected={activityMode === value} key={value} className={activityMode === value ? 'selected' : ''} onClick={() => setActivityMode(value)}>{value}</button>
        ))}
      </div>
      {activityMode === 'Riwayat Pencarian' ? (
        <>
          {entries.length ? <div className="history-list">{entries.map((item) => <button type="button" className="history-entry" key={item.query} onClick={() => onSearch(item.query)}><span className="history-icon"><Search size={17} /></span><span className="history-text"><strong>{item.query}</strong><small>{item.date} <i /> {item.time}</small></span><span className="history-mode">{item.type === 'Suara' ? <Mic size={14} /> : <Search size={14} />}{item.type}</span><ChevronRight size={17} /></button>)}</div> : <div className="empty-state"><span><History size={22} /></span><h3>Belum ada riwayat pencarian</h3><p>Pencarian yang kamu lakukan akan muncul di sini.</p></div>}
        </>
      ) : (
        <>
          <div className="history-tabs loan-history-tabs">{['Semua', 'Dipinjam', 'Dikembalikan'].map((value) => <button type="button" key={value} className={loanMode === value ? 'selected' : ''} onClick={() => setLoanMode(value)}>{value}</button>)}</div>
          {loanEntries.length ? (
            <div className="loan-history-list">
              {loanEntries.map((record) => {
                const book = books.find((item) => item.id === record.bookId)
                if (!book) return null
                const displayStatus = record.status === 'Dikembalikan' ? 'Dikembalikan' : 'Dipinjam'
                const loanDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(record.createdAt))
                return (
                  <article className="loan-history-entry" key={record.transactionNumber}>
                    <BookCover book={book} className="loan-history-cover" />
                    <div className="loan-history-copy">
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                      <small>Tanggal peminjaman: {loanDate}</small>
                    </div>
                    <b className={`loan-history-status ${displayStatus === 'Dikembalikan' ? 'returned' : ''}`}>{displayStatus}</b>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-state"><span><BookOpen size={22} /></span><h3>Belum ada riwayat peminjaman</h3><p>Buku yang Anda pinjam akan tampil di sini.</p></div>
          )}
        </>
      )}
    </div>
  )
}

function ProfilePage({ favorites: favoriteBooks, onOpen }: { favorites: Book[]; onOpen: (book: Book) => void }) {
  return (
    <div className="standard-page profile-page">
      <section className="profile-header"><span className="profile-avatar">A</span><div><span className="overline">ANGGOTA SEJAK 2024</span><h2>Adi Pratama</h2><p>Selamat datang di ruang bacamu.</p></div><button type="button" className="secondary-button"><UserRound size={16} /> Edit Profil</button></section>
      <div className="profile-stats"><div><BookOpen size={19} /><strong>12</strong><span>Buku dibaca</span></div><div><Heart size={19} /><strong>{favoriteBooks.length}</strong><span>Buku favorit</span></div><div><Clock3 size={19} /><strong>8 jam</strong><span>Waktu membaca</span></div></div>
      <BookSection title="Buku Favorit" subtitle="Koleksi yang kamu simpan" action={() => undefined} books={favoriteBooks} onOpen={onOpen} />
      {!favoriteBooks.length && <div className="empty-state"><span><Heart size={22} /></span><h3>Belum ada buku favorit</h3><p>Simpan buku yang kamu suka untuk menemukannya lagi.</p></div>}
    </div>
  )
}

function FavoritesPage({ favorites: favoriteBooks, onOpen }: { favorites: Book[]; onOpen: (book: Book) => void }) {
  return (
    <div className="standard-page favorites-page">
      <div className="result-heading">
        <div><span className="overline">KOLEKSI PRIBADI</span><h2>Favorit</h2><p>Buku yang kamu simpan untuk dibaca nanti.</p></div>
      </div>
      {favoriteBooks.length
        ? <BookSection title="Buku Favorit" subtitle="Koleksi yang kamu simpan" action={() => undefined} books={favoriteBooks} onOpen={onOpen} />
        : <div className="empty-state"><span><Heart size={22} /></span><h3>Belum ada buku favorit</h3><p>Simpan buku yang kamu suka untuk menemukannya lagi.</p></div>}
    </div>
  )
}
