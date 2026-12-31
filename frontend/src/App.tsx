import { BrowserRouter, useLocation } from 'react-router-dom'
import PustakawanApp from './pustakawan/PustakawanApp'
import UserApp from './user/UserApp'

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

function AppContent() {
  const { pathname } = useLocation()
  const isSharedAuthRoute = pathname === '/login' || pathname === '/register'
  return pathname.startsWith('/pustakawan') || isSharedAuthRoute ? <PustakawanApp /> : <UserApp />
}
