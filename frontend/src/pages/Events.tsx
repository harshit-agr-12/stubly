import { CalendarDays, ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BookingModal } from '../components/BookingModal'
import { CategoryFilter, type CategoryOption } from '../components/CategoryFilter'
import { FeaturedEvent } from '../components/FeaturedEvent'
import { EventGrid } from '../components/EventGrid'
import { Navbar } from '../components/Navbar'
import { SearchBar } from '../components/SearchBar'
import { mockEvents } from '../data/mockEvents'
import type { Event } from '../types/event'

export function Events() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryOption>('All')
  const [date, setDate] = useState('')
  const [price, setPrice] = useState('all')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timer)
  }, [])

  const featuredEvent = mockEvents.find((event) => event.featured)

  const filteredEvents = useMemo(() => {
    return mockEvents.filter((event) => {
      const matchesSearch = `${event.name} ${event.venue}`.toLowerCase().includes(search.trim().toLowerCase())
      const matchesCategory = category === 'All' || event.category === category
      const matchesDate = !date || event.startDate.slice(0, 10) === date
      const matchesPrice =
        price === 'all' ||
        (price === 'under50' && event.price < 50) ||
        (price === '50to100' && event.price >= 50 && event.price <= 100) ||
        (price === 'over100' && event.price > 100)
      return matchesSearch && matchesCategory && matchesDate && matchesPrice
    })
  }, [search, category, date, price])

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setDate('')
    setPrice('all')
  }

  const hasFilters = search !== '' || category !== 'All' || date !== '' || price !== 'all'

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 lg:px-8 lg:pt-14">
        <header>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">Explore Stubly</p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Discover Events</h1>
          <p className="mt-3 text-base text-slate-400">Find your next unforgettable experience.</p>
        </header>

        <section className="mt-8 rounded-2xl border border-white/8 bg-[#111629]/70 p-3 backdrop-blur-sm" aria-label="Event filters">
          <div className="flex flex-col gap-3 lg:flex-row">
            <SearchBar value={search} onChange={setSearch} />
            <div className="grid grid-cols-2 gap-3 lg:flex">
              <label className="relative">
                <span className="sr-only">Filter by date</span>
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-12 w-full rounded-xl border border-white/8 bg-[#151b2e] pl-10 pr-3 text-sm text-slate-300 outline-none [color-scheme:dark] focus:border-violet-500/60 lg:w-44" />
              </label>
              <label className="relative">
                <span className="sr-only">Filter by price</span>
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select value={price} onChange={(event) => setPrice(event.target.value)} className="h-12 w-full appearance-none rounded-xl border border-white/8 bg-[#151b2e] pl-10 pr-9 text-sm text-slate-300 outline-none focus:border-violet-500/60 lg:w-44">
                  <option value="all">Any price</option>
                  <option value="under50">Under $50</option>
                  <option value="50to100">$50–$100</option>
                  <option value="over100">Over $100</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </label>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <CategoryFilter value={category} onChange={setCategory} />
            {hasFilters && <button onClick={clearFilters} className="hidden shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:text-white sm:flex"><RotateCcw className="h-4 w-4" /> Clear</button>}
          </div>
        </section>

        {loading ? (
          <div className="mt-8 space-y-8" aria-label="Loading events">
            <div className="h-[390px] animate-pulse rounded-3xl bg-[#151b2e]" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => <div key={item} className="h-96 animate-pulse rounded-2xl bg-[#151b2e]" />)}
            </div>
          </div>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-red-400/20 bg-red-500/5 p-10 text-center">
            <h2 className="text-xl font-bold">We couldn't load events</h2>
            <p className="mt-2 text-sm text-slate-400">Please check your connection and try again.</p>
            <button onClick={() => { setError(false); setLoading(true); window.setTimeout(() => setLoading(false), 450) }} className="mt-5 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold">Try again</button>
          </section>
        ) : (
          <>
            {featuredEvent && !hasFilters && <div className="mt-8"><FeaturedEvent event={featuredEvent} onBook={setSelectedEvent} /></div>}

            <section className="mt-12">
              <div className="mb-6 flex items-end justify-between">
                <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">Curated for you</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Upcoming events</h2></div>
                <p className="text-sm text-slate-500">{filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'}</p>
              </div>

              {filteredEvents.length > 0 ? <EventGrid events={filteredEvents.filter((event) => event.id !== featuredEvent?.id || hasFilters)} onBook={setSelectedEvent} /> : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-violet-500/10"><CalendarDays className="h-5 w-5 text-violet-400" /></div>
                  <h3 className="mt-4 text-lg font-bold">No events found</h3>
                  <p className="mt-2 text-sm text-slate-400">Try changing or clearing your filters.</p>
                  <button onClick={clearFilters} className="mt-5 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white">Clear filters</button>
                </div>
              )}
            </section>
          </>
        )}
      </main>
      <BookingModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  )
}
