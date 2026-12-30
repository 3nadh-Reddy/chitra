import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { ComingSoonPage } from './pages/ComingSoonPage'

const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))

const CarriersPage = lazy(() => import('./features/carriers/CarriersPage').then((m) => ({ default: m.CarriersPage })))
const RateCardsPage = lazy(() => import('./features/rate-cards/RateCardsPage').then((m) => ({ default: m.RateCardsPage })))
const ShipmentsPage = lazy(() => import('./features/shipments/ShipmentsPage').then((m) => ({ default: m.ShipmentsPage })))
const InvoicesPage = lazy(() => import('./features/invoices/InvoicesPage').then((m) => ({ default: m.InvoicesPage })))

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="audit" element={<ComingSoonPage title="Audit Center" />} />
        <Route path="disputes" element={<ComingSoonPage title="Disputes" />} />
        <Route path="analytics" element={<ComingSoonPage title="Analytics" />} />
        <Route path="settings" element={<ComingSoonPage title="Settings" />} />
        <Route path="carriers" element={<CarriersPage />} />
        <Route path="rate-cards" element={<RateCardsPage />} />
        <Route path="shipments" element={<ShipmentsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  )
}
