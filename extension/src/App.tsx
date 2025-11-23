import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Profile from './pages/Profile'
import Provider from './context/provider'

function AppRoutes() {
  const { user, isLoading } = useApp()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-600 dark:text-slate-400">Loading...</div>
      </div>
    )
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user.type ? <Navigate to="/chat" replace /> : <Navigate to="/login" replace />
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/chat" element={user.type ? <Chat /> : <Navigate to="/login" replace />}
      />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}

export default function App() {
  return (
    <Provider>
      <MemoryRouter>
        <AppRoutes />
      </MemoryRouter>
    </Provider>
  )
}
