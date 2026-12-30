import { useEffect, useMemo, useState } from 'react'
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
  ChevronRight,
  Clock3,
  FileText,
  Heart,
  History,
  Home,
  MapPin,
  Mic,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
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
}

type Page = 'welcome' | 'home' | 'search' | 'voice' | 'detail' | 'recommendations' | 'location' | 'history' | 'profile'
type Filter = 'Semua' | 'Buku' | 'Penulis' | 'Kategori'
type HomeCategory = 'Semua' | 'Sejarah' | 'Biografi' | 'Novel'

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
  },
]

const searchHistory = [
  { query: 'Buku tentang sejarah', date: '28 Des 2026', time: '14.30', type: 'Suara' },
  { query: 'Bung Karno', date: '28 Des 2026', time: '13.20', type: 'Ketik' },
  { query: 'Novel romantis', date: '27 Des 2026', time: '17.10', type: 'Ketik' },
  { query: 'Buku anak', date: '27 Des 2026', time: '15.45', type: 'Suara' },
]

const navigation: { id: 'home' | 'history' | 'profile'; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'history', label: 'Riwayat', icon: History },
  { id: 'profile', label: 'Profil', icon: UserRound },
]

const pagePaths: Record<Page, string> = {
  welcome: '/',
  home: '/beranda',
  search: '/pencarian',
  voice: '/pencarian-suara',
  detail: '/detail-buku',
  recommendations: '/rekomendasi',
  location: '/lokasi-rak',
  history: '/riwayat',
  profile: '/profil',
}

const routePages: Record<string, Page> = {
  '/': 'welcome',
  '/beranda': 'home',
  '/pencarian': 'search',
  '/pencarian-suara': 'voice',
  '/detail-buku': 'detail',
  '/rekomendasi': 'recommendations',
  '/lokasi-rak': 'location',
  '/riwayat': 'history',
  '/profil': 'profile',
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

function Availability() {
  return <span className="availability"><i /> Tersedia</span>
}

function BookCard({ book, onOpen }: { book: Book; onOpen: (book: Book) => void }) {
  return (
    <button type="button" className="book-card scroll-reveal" onClick={() => onOpen(book)}>
      <BookCover book={book} />
      <span className="book-card-text">
        <strong>{book.title}</strong>
        <small>{book.author}</small>
        <Availability />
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
  const [homeCategory, setHomeCategory] = useState<HomeCategory>('Semua')
  const [selectedBook, setSelectedBook] = useState<Book>(books[0])
  const [favorites, setFavorites] = useState<number[]>([2])
  const [listening, setListening] = useState(false)
  const [history, setHistory] = useState(searchHistory)

  useEffect(() => {
    if (!routePages[location.pathname]) navigate('/beranda', { replace: true })
  }, [location.pathname, navigate])

  function setPage(nextPage: Page) {
    if (location.pathname !== pagePaths[nextPage]) navigate(pagePaths[nextPage])
  }

  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.scroll-reveal')
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          currentObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })

    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [page])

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

  const homeBooks = useMemo(() => {
    const term = submittedQuery.toLocaleLowerCase('id')
    return books.filter((book) => {
      const matchesTerm = !term || `${book.title} ${book.author} ${book.category} ${book.genre}`
        .toLocaleLowerCase('id')
        .includes(term)
      return matchesTerm && (homeCategory === 'Semua' || book.category === homeCategory)
    })
  }, [homeCategory, submittedQuery])

  function search(value = query) {
    const clean = value.trim()
    setQuery(clean)
    setSubmittedQuery(clean)
    setFilter('Semua')
    setHomeCategory('Semua')
    if (page !== 'home') setPage('search')
  }

  function openBook(book: Book) {
    setSelectedBook(book)
    setPage('detail')
  }

  function toggleFavorite() {
    setFavorites((current) => current.includes(selectedBook.id)
      ? current.filter((id) => id !== selectedBook.id)
      : [...current, selectedBook.id])
  }

  function navTo(id: 'home' | 'history' | 'profile') {
    setPage(id)
  }

  const selectedIsFavorite = favorites.includes(selectedBook.id)
  const activeNav = page === 'history' ? 'history' : page === 'profile' ? 'profile' : 'home'
  return (
    <div className={`library-shell ${page === 'welcome' ? 'welcome-mode' : ''}`}>
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-heading">
            <button type="button" className="app-brand" onClick={() => setPage('home')} aria-label="Kembali ke beranda PustakaIn">
              <span className="app-brand-icon"><BookOpen size={29} /></span>
              <span className="app-brand-copy"><strong>PustakaIn</strong><small>Membaca, Menambah Ilmu</small></span>
            </button>
          </div>
          <div className="topbar-actions">
            <button type="button" className="notification-button" aria-label="Notifikasi"><Bell size={19} /><i /></button>
          </div>
        </header>

        <div className={`page-content ${page === 'home' ? 'home-content' : ''} ${page === 'detail' ? 'detail-content' : ''}`}>
          {page === 'welcome' && <WelcomePage onSelect={() => setPage('home')} />}
          {page === 'home' && <HomePage query={query} setQuery={setQuery} submittedQuery={submittedQuery} books={homeBooks} category={homeCategory} setCategory={setHomeCategory} onSearch={search} setPage={setPage} onOpen={openBook} />}
          {page === 'search' && <SearchPage query={query} setQuery={setQuery} onSearch={search} results={searchResults} filter={filter} setFilter={setFilter} onOpen={openBook} />}
          {page === 'voice' && <VoicePage listening={listening} setListening={setListening} onSearch={search} />}
          {page === 'detail' && <DetailPage book={selectedBook} favorite={selectedIsFavorite} onFavorite={toggleFavorite} setPage={setPage} />}
          {page === 'recommendations' && <RecommendationsPage onOpen={openBook} />}
          {page === 'location' && <LocationPage book={selectedBook} />}
          {page === 'history' && <HistoryPage entries={history} onSearch={search} onClear={() => setHistory([])} />}
          {page === 'profile' && <ProfilePage favorites={books.filter((book) => favorites.includes(book.id))} onOpen={openBook} />}
        </div>
      </main>

      {page !== 'welcome' && (
        <nav className="mobile-nav" aria-label="Navigasi bawah">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button type="button" key={id} className={activeNav === id ? 'active' : ''} onClick={() => navTo(id)}><Icon size={20} /><span>{label}</span></button>
          ))}
        </nav>
      )}
    </div>
  )
}

function WelcomePage({ onSelect }: { onSelect: () => void }) {
  return (
    <section className="welcome-screen">
      <div className="welcome-inner">
        <div className="welcome-intro">
          <span className="welcome-overline"><BookOpen size={14} /> RUANG BACA DIGITALMU</span>
          <h2>Selamat <span>Datang!</span></h2>
          <p>Silahkan pilih kategori pengguna<br className="mobile-break" /> untuk melanjutkan</p>
        </div>
        <div className="welcome-options">
          <button type="button" className="welcome-option" onClick={onSelect}>
            <span className="welcome-option-icon"><BookOpen size={22} /></span>
            <span className="welcome-option-copy"><strong>Cari Buku, Penulis<br className="mobile-break" /> atau Kategori</strong><small>Untuk semua pengunjung</small></span>
            <span className="welcome-option-arrow"><ArrowRight size={19} /></span>
          </button>
          <button type="button" className="welcome-option" onClick={onSelect}>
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

function HomePage({ query, setQuery, submittedQuery, books: homeBooks, category, setCategory, onSearch, setPage, onOpen }: {
  query: string
  setQuery: (value: string) => void
  submittedQuery: string
  books: Book[]
  category: HomeCategory
  setCategory: (category: HomeCategory) => void
  onSearch: (value?: string) => void
  setPage: (page: Page) => void
  onOpen: (book: Book) => void
}) {
  return (
    <div className="home-page">
      <section className="welcome-panel home-hero">
        <div className="welcome-copy">
          <span className="overline"><BookOpen size={14} /> RUANG BACA DIGITALMU</span>
          <h2>Temukan buku<br /><span>favoritmu.</span></h2>
          <p>Gunakan pencarian suara atau jelajahi koleksi untuk menemukan bacaan favoritmu.</p>
          <button type="button" className="primary-button" onClick={() => document.querySelector<HTMLInputElement>('.home-search-input')?.focus()}>Jelajahi koleksi <ArrowRight size={16} /></button>
        </div>
      </section>

      <section className="home-search">
        <Search size={19} />
        <input className="home-search-input" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') onSearch() }} placeholder="Cari buku, penulis, atau kategori..." aria-label="Cari buku" />
        {query && <button type="button" className="clear-button" onClick={() => onSearch('')} aria-label="Hapus pencarian"><X size={17} /></button>}
        <button type="button" className="voice-shortcut" onClick={() => setPage('voice')} aria-label="Pencarian suara"><Mic size={18} /></button>
        <button type="button" className="search-button" onClick={() => onSearch()}>Cari Buku</button>
      </section>

      <div className="quick-links">
        <QuickLink icon={Mic} title="Cari Suara" subtitle="Ucapkan judul buku" onClick={() => setPage('voice')} />
        <QuickLink icon={History} title="Riwayat" subtitle="Lihat pencarianmu" onClick={() => setPage('history')} />
        <QuickLink icon={Heart} title="Favorit" subtitle="Buku tersimpan" onClick={() => setPage('profile')} />
        <QuickLink icon={MapPin} title="Lokasi Rak" subtitle="Temukan bukumu" onClick={() => setPage('location')} />
      </div>

      <FeaturedBookSection
        title={submittedQuery ? 'Hasil Pencarian' : 'Buku Populer'}
        action={submittedQuery ? undefined : () => setPage('recommendations')}
        books={submittedQuery || category !== 'Semua' ? homeBooks : homeBooks.slice(0, 4)}
        category={category}
        setCategory={setCategory}
        onOpen={onOpen}
      />
      {!submittedQuery && category === 'Semua' && <BookSection title="Rekomendasi Untukmu" subtitle="Buku pilihan berdasarkan minatmu" action={() => setPage('recommendations')} books={books.slice(2, 6)} onOpen={onOpen} />}
    </div>
  )
}

function QuickLink({ icon: Icon, title, subtitle, onClick }: { icon: LucideIcon; title: string; subtitle: string; onClick: () => void }) {
  return <button type="button" className="quick-link" onClick={onClick}><span className="quick-link-icon"><Icon size={19} /></span><span className="quick-link-copy"><strong>{title}</strong><small>{subtitle}</small></span><ChevronRight size={16} /></button>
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

function FeaturedBookSection({ title, action, books: sectionBooks, category, setCategory, onOpen }: {
  title: string
  action?: () => void
  books: Book[]
  category: HomeCategory
  setCategory: (category: HomeCategory) => void
  onOpen: (book: Book) => void
}) {
  const categories: HomeCategory[] = ['Semua', 'Sejarah', 'Biografi', 'Novel']
  return (
    <section className="featured-section">
      <div className="section-heading">
        <div><h2>{title}</h2></div>
        {action && <button type="button" className="text-button" onClick={action}>Lihat Semua <ArrowRight size={15} /></button>}
      </div>
      <div className="featured-filter-row" aria-label="Filter kategori buku">
        {categories.map((item) => <button type="button" key={item} className={`filter-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      <div className="featured-book-grid">
        {sectionBooks.length ? sectionBooks.map((book) => (
          <button type="button" className="featured-book-card scroll-reveal" key={book.id} onClick={() => onOpen(book)}>
            <img src={book.image} alt="" loading="lazy" />
            <span className="featured-book-shade" />
            <span className="featured-book-brand">PustakaIn</span>
            <span className="featured-book-copy"><strong>{book.title}</strong><small>{book.author}</small></span>
          </button>
        )) : <p className="featured-empty">Tidak ada buku yang cocok. Coba kata kunci atau kategori lain.</p>}
      </div>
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
          <span className="result-copy"><strong>{book.title}</strong><small>{book.author}</small><span className="result-category">{book.category} <i /> {book.genre}</span><Availability /><span className="shelf-text"><MapPin size={13} /> Rak {book.shelf}</span></span>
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
          <h3>{book.title}</h3><p className="detail-author">oleh <strong>{book.author}</strong></p><Availability />
          <div className="metadata-grid">
            <div><BookOpen size={19} /><span><small>Penerbit</small><strong>{book.publisher}</strong></span></div>
            <div><CalendarDays size={19} /><span><small>Tahun Terbit</small><strong>{book.year}</strong></span></div>
            <div><Barcode size={19} /><span><small>ISBN</small><strong>{book.isbn}</strong></span></div>
            <div><Tag size={19} /><span><small>Kategori</small><strong>{book.category}</strong></span></div>
          </div>
          <div className="book-description"><h4><FileText size={18} /> Deskripsi</h4><p>{book.description}</p></div>
          <button type="button" className="location-strip" onClick={() => setPage('location')}><span><MapPin size={19} /></span><span><strong>Lokasi Rak</strong><small>Rak {book.shelf} · {book.floor}</small></span><ChevronRight size={17} /></button>
          <div className="detail-buttons"><button type="button" className="primary-button" onClick={onFavorite}>{favorite ? <Check size={17} /> : <Bookmark size={17} />}{favorite ? 'Tersimpan di Favorit' : 'Tambah ke Favorit'}</button><button type="button" className="secondary-button" onClick={() => setPage('location')}><MapPin size={17} /> Lokasi Rak</button></div>
        </div>
      </section>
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

function HistoryPage({ entries: allEntries, onSearch, onClear }: {
  entries: typeof searchHistory
  onSearch: (value?: string) => void
  onClear: () => void
}) {
  const [mode, setMode] = useState('Semua')
  const entries = allEntries.filter((item) => mode === 'Semua' || item.type === mode)
  return (
    <div className="standard-page history-page">
      <div className="result-heading"><div><span className="overline">PENCARIAN TERAKHIR</span><h2>Riwayat Pencarian</h2><p>Temukan kembali buku yang pernah kamu cari.</p></div>{allEntries.length > 0 && <button type="button" className="clear-history" onClick={onClear}>Hapus riwayat</button>}</div>
      <div className="history-tabs">{['Semua', 'Suara', 'Ketik'].map((value) => <button type="button" key={value} className={mode === value ? 'selected' : ''} onClick={() => setMode(value)}>{value}</button>)}</div>
      {entries.length ? <div className="history-list">{entries.map((item) => <button type="button" className="history-entry" key={item.query} onClick={() => onSearch(item.query)}><span className="history-icon"><Search size={17} /></span><span className="history-text"><strong>{item.query}</strong><small>{item.date} <i /> {item.time}</small></span><span className="history-mode">{item.type === 'Suara' ? <Mic size={14} /> : <Search size={14} />}{item.type}</span><ChevronRight size={17} /></button>)}</div> : <div className="empty-state"><span><History size={22} /></span><h3>Belum ada riwayat pencarian</h3><p>Pencarian yang kamu lakukan akan muncul di sini.</p></div>}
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
