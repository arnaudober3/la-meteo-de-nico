import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, Navigate, useNavigate, useLocation } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import AdminPage from './admin/AdminPage.jsx'
import LoginPage from './admin/LoginPage.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { ThemeProvider } from './theme/ThemeProvider.jsx'
import PwaUpdatePrompt from './PwaUpdatePrompt.jsx'
import { checkAuth, clearToken } from './admin/auth.js'

/**
 * Wraps a route so it redirects to /admin/login when the user is not
 * authenticated. Shows nothing while the token is being verified.
 */
function RequireAuth({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [status, setStatus] = useState('checking') // 'checking' | 'ok' | 'denied'

  useEffect(() => {
    checkAuth().then(valid => {
      if (valid) {
        setStatus('ok')
      } else {
        clearToken()
        setStatus('denied')
      }
    })
  }, [location.pathname])

  if (status === 'checking') return null
  if (status === 'denied') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }
  return children
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <PwaUpdatePrompt />
    </ThemeProvider>
  </StrictMode>,
)
