import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './layout/AppLayout'

const CarriersPage = lazy(() => import('./features/carriers/CarriersPage').then((m) => ({ default: m.CarriersPage })))
const RateCardsPage = lazy(() => import('./features/rate-cards/RateCardsPage').then((m) => ({ default: m.RateCardsPage })))
const ShipmentsPage = lazy(() => import('./features/shipments/ShipmentsPage').then((m) => ({ default: m.ShipmentsPage })))
const InvoicesPage = lazy(() => import('./features/invoices/InvoicesPage').then((m) => ({ default: m.InvoicesPage })))
const ComponentsPage = lazy(() => import('./pages/ComponentsPage').then((m) => ({ default: m.ComponentsPage })))

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/carriers" replace />} />
        <Route path="carriers" element={<CarriersPage />} />
        <Route path="rate-cards" element={<RateCardsPage />} />
        <Route path="shipments" element={<ShipmentsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="components" element={<ComponentsPage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  )
}
