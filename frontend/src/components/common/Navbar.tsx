import { CalendarDays, LayoutDashboard, LogIn, LogOut, Menu, Ticket, UserPlus, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAdmin, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U'

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0b1020]/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <NavLink to="/" className="flex items-center gap-2.5" aria-label="Stubly home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/20">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">Stubly</span>
        </NavLink>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/events" className={linkClass}>
            Explore Events
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            My Bookings
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-violet-500 to-blue-500 text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="max-w-28 truncate text-xs font-medium text-slate-200">
                  {user.name}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <LogIn className="h-4 w-4" /> Login
              </NavLink>
              <NavLink
                to="/register"
                className="flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <UserPlus className="h-4 w-4" /> Sign up
              </NavLink>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((open) => !open)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-slate-300 md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-white/8 px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <NavLink onClick={closeMenu} to="/events" className={linkClass}>
              Explore Events
            </NavLink>
            <NavLink onClick={closeMenu} to="/bookings" className={linkClass}>
              My Bookings
            </NavLink>
            {isAdmin && (
              <NavLink onClick={closeMenu} to="/admin" className={linkClass}>
                <span className="flex items-center gap-2">
                  <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                </span>
              </NavLink>
            )}

            <div className="mt-2 border-t border-white/8 pt-3">
              {isAuthenticated && user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-violet-500 to-blue-500 text-xs font-bold text-white">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:text-white"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <NavLink
                    onClick={closeMenu}
                    to="/login"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300"
                  >
                    <LogIn className="h-4 w-4" /> Login
                  </NavLink>
                  <NavLink
                    onClick={closeMenu}
                    to="/register"
                    className="flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <UserPlus className="h-4 w-4" /> Create account
                  </NavLink>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/8 px-3 py-2 text-xs text-slate-500">
              <CalendarDays className="h-4 w-4" /> 2026 event season is live
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
