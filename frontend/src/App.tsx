import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './layout/AppLayout'

const CarriersPage = lazy(() => import('./features/carriers/CarriersPage').then((m) => ({ default: m.CarriersPage })))
const ComponentsPage = lazy(() => import('./pages/ComponentsPage').then((m) => ({ default: m.ComponentsPage })))

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/carriers" replace />} />
        <Route path="carriers" element={<CarriersPage />} />
        <Route path="components" element={<ComponentsPage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  )
}
