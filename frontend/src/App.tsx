import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { Layout } from '@/components/Layout'
import { CaseFormPage } from '@/pages/CaseFormPage'
import { CasesPage } from '@/pages/CasesPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<CasesPage />} />
          <Route path="/cases/new" element={<CaseFormPage />} />
          <Route path="/cases/:id/edit" element={<CaseFormPage />} />
          <Route path="/cases/:id/report" element={<div className="p-6 text-sm text-slate-500">Report View (Phase 5)</div>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
