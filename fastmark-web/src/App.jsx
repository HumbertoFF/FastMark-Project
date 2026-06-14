import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ErrorBoundary from './components/ui/ErrorBoundary'

// Pages
import LoginPage from './pages/LoginPage'
import PublicBookingPage from './pages/public/PublicBookingPage'
import CancelBookingPage from './pages/public/CancelBookingPage'
import OwnerLayout from './components/layout/OwnerLayout'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import OwnerAppointments from './pages/owner/OwnerAppointments'
import OwnerServices from './pages/owner/OwnerServices'
import OwnerProfessionals from './pages/owner/OwnerProfessionals'
import OwnerSettings from './pages/owner/OwnerSettings'
import OwnerReports from './pages/owner/OwnerReports'
import AdminLayout from './components/layout/AdminLayout'
import AdminTenants from './pages/admin/AdminTenants'
import AdminTenantEdit from './pages/admin/AdminTenantEdit'
import AdminThemes from './pages/admin/AdminThemes'
import AdminUsers from './pages/admin/AdminUsers'
import AdminProfile from './pages/admin/AdminProfile'
import ResetPasswordPage from './pages/public/ResetPasswordPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000 },
  },
})

function ProtectedRoute({ children, role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Rotas públicas */}
      <Route path="/login" element={
        user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/owner'} replace /> : <LoginPage />
      } />
      <Route path="/:slug" element={<PublicBookingPage />} />
      <Route path="/booking/cancel/:hash" element={<CancelBookingPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Rotas do dono */}
      <Route path="/owner" element={
        <ProtectedRoute role="OWNER">
          <OwnerLayout />
        </ProtectedRoute>
      }>
        <Route index element={<OwnerDashboard />} />
        <Route path="appointments" element={<OwnerAppointments />} />
        <Route path="services" element={<OwnerServices />} />
        <Route path="professionals" element={<OwnerProfessionals />} />
        <Route path="settings" element={<OwnerSettings />} />
        <Route path="reports" element={<OwnerReports />} />
      </Route>

      {/* Rotas do admin */}
      <Route path="/admin" element={
        <ProtectedRoute role="ADMIN">
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminTenants />} />
        <Route path="tenants/:id/edit" element={<AdminTenantEdit />} />
        <Route path="themes" element={<AdminThemes />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>

      {/* Redirect padrão */}
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <AppRoutes />
            </ErrorBoundary>
          </BrowserRouter>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
