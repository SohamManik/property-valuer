import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { Layout } from '@/components/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AuthProvider } from '@/hooks/useAuth'
import { CaseFormPage } from '@/pages/CaseFormPage'
import { CasesPage } from '@/pages/CasesPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RatesPage } from '@/pages/RatesPage'
import { ReportPage } from '@/pages/ReportPage'

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <CasesPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/rates"
            element={
              <ProtectedLayout>
                <RatesPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/cases/new"
            element={
              <ProtectedLayout>
                <CaseFormPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/cases/:id/edit"
            element={
              <ProtectedLayout>
                <CaseFormPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/cases/:id/report"
            element={
              <ProtectedLayout>
                <ReportPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="*"
            element={
              <ProtectedLayout>
                <NotFoundPage />
              </ProtectedLayout>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
