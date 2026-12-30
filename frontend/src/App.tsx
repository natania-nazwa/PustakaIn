import { BrowserRouter } from 'react-router-dom'
import UserApp from './user/UserApp'

export default function App() {
  return (
    <BrowserRouter>
      <UserApp />
    </BrowserRouter>
  )
}
