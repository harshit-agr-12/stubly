import { CalendarDays, LogOut, Menu, Ticket, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const isAdmin = false

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`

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
          <NavLink to="/" className={linkClass}>Explore Events</NavLink>
          <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>
          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin Dashboard</NavLink>}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button className="grid h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-slate-800 text-sm font-semibold text-white" aria-label="Open profile">AR</button>
          <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>

        <button onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-slate-300 md:hidden" aria-label="Toggle navigation">
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-white/8 px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <NavLink onClick={() => setMenuOpen(false)} to="/" className={linkClass}>Explore Events</NavLink>
            <NavLink onClick={() => setMenuOpen(false)} to="/bookings" className={linkClass}>My Bookings</NavLink>
            {isAdmin && <NavLink onClick={() => setMenuOpen(false)} to="/admin" className={linkClass}>Admin Dashboard</NavLink>}
            <button className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400"><CalendarDays className="h-4 w-4" /> Profile & logout</button>
          </div>
        </div>
      )}
    </header>
  )
}
