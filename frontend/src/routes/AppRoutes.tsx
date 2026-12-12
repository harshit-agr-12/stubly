import { Routes, Route } from 'react-router-dom'

import { RequireAuth } from '../components/auth/RequireAuth'
import Login from '../features/auth/pages/Login'
import Register from '../features/auth/pages/Register'

import Events from '../features/events/pages/Events'
import MyBookings from '../features/bookings/pages/MyBookings'
import AdminDashboard from '../pages/AdminDashboard'

import MainLayout from '../layouts/MainLayout'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Main application */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Events />} />
        <Route path="/events" element={<Events />} />
        <Route
          path="/bookings"
          element={
            <RequireAuth>
              <MyBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <RequireAuth>
              <MyBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAuth admin>
              <AdminDashboard />
            </RequireAuth>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
