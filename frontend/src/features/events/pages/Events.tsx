import { CalendarDays, ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookingModal } from '../../../components/BookingModal'
import { CategoryFilter } from '../../../components/CategoryFilter'
import { FeaturedEvent } from '../../../components/FeaturedEvent'
import { EventGrid } from '../../../components/EventGrid'
import { SearchBar } from '../../../components/SearchBar'
import { useAuth } from '../../../hooks/useAuth'
import { getErrorMessage } from '../../../services/api'
import { getUpcomingEvents, searchEvents } from '../../../services/eventsService'
import type { EventSearchParams } from '../../../services/eventsService'
import type { Event } from '../../../types/event'

export default function Events() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [date, setDate] = useState('')
  const [price, setPrice] = useState('all')
  const [events, setEvents] = useState<Event[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [featured, setFeatured] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true

    getUpcomingEvents()
      .then((list) => {
        if (!active) return
        setCategories(Array.from(new Set(list.map((event) => event.category))).sort())
        setFeatured(list[0] ?? null)
      })
      .catch(() => {
        // The filtered request below surfaces user-facing errors.
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  useEffect(() => {
    let active = true

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError(null)

      try {
        const dateFrom = date ? new Date(`${date}T00:00:00`).toISOString() : undefined
        const dateTo = date ? new Date(`${date}T23:59:59.999`).toISOString() : undefined
        const priceParams: Pick<EventSearchParams, 'minPrice' | 'maxPrice'> =
          price === 'under500'
            ? { maxPrice: 499.99 }
            : price === '500to1000'
              ? { minPrice: 500, maxPrice: 1000 }
              : price === 'over1000'
                ? { minPrice: 1000.01 }
                : {}

        const list = await searchEvents({
          name: search.trim() || undefined,
          category: category !== 'All' ? category : undefined,
          dateFrom,
          dateTo,
          ...priceParams,
        })

        if (active) setEvents(list)
      } catch (fetchError) {
        if (active) setError(getErrorMessage(fetchError))
      } finally {
        if (active) setLoading(false)
      }
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, category, date, price, refreshKey])

  const hasFilters = search !== '' || category !== 'All' || date !== '' || price !== 'all'

  const visibleEvents = useMemo(() => {
    if (!featured || hasFilters) return events
    return events.filter((event) => event.id !== featured.id)
  }, [events, featured, hasFilters])

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setDate('')
    setPrice('all')
  }

  const handleBook = (event: Event) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }

    setSelectedEvent(event)
  }

  const refresh = () => setRefreshKey((key) => key + 1)

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 lg:px-8 lg:pt-14">
        <header>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">
            Explore Stubly
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Discover Events</h1>
          <p className="mt-3 text-base text-slate-400">Find your next unforgettable experience.</p>
        </header>

        <section
          className="mt-8 rounded-2xl border border-white/8 bg-[#111629]/70 p-3 backdrop-blur-sm"
          aria-label="Event filters"
        >
          <div className="flex flex-col gap-3 lg:flex-row">
            <SearchBar value={search} onChange={setSearch} />
            <div className="grid grid-cols-2 gap-3 lg:flex">
              <label className="relative">
                <span className="sr-only">Filter by date</span>
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="h-12 w-full rounded-xl border border-white/8 bg-[#151b2e] pl-10 pr-3 text-sm text-slate-300 outline-none [color-scheme:dark] focus:border-violet-500/60 lg:w-44"
                />
              </label>
              <label className="relative">
                <span className="sr-only">Filter by price</span>
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="h-12 w-full appearance-none rounded-xl border border-white/8 bg-[#151b2e] pl-10 pr-9 text-sm text-slate-300 outline-none focus:border-violet-500/60 lg:w-44"
                >
                  <option value="all">Any price</option>
                  <option value="under500">Under ₹500</option>
                  <option value="500to1000">₹500–₹1,000</option>
                  <option value="over1000">Over ₹1,000</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </label>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <CategoryFilter value={category} categories={categories} onChange={setCategory} />
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="hidden shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:text-white sm:flex"
              >
                <RotateCcw className="h-4 w-4" /> Clear
              </button>
            )}
          </div>
        </section>

        {loading ? (
          <div className="mt-8 space-y-8" aria-label="Loading events">
            <div className="h-[390px] animate-pulse rounded-3xl bg-[#151b2e]" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-96 animate-pulse rounded-2xl bg-[#151b2e]" />
              ))}
            </div>
          </div>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-red-400/20 bg-red-500/5 p-10 text-center">
            <h2 className="text-xl font-bold">We couldn't load events</h2>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
            <button
              onClick={refresh}
              className="mt-5 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold"
            >
              Try again
            </button>
          </section>
        ) : (
          <>
            {featured && !hasFilters && (
              <div className="mt-8">
                <FeaturedEvent event={featured} onBook={handleBook} />
              </div>
            )}

            <section className="mt-12">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">
                    Curated for you
                  </p>
                  <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Upcoming events</h2>
                </div>
                <p className="text-sm text-slate-500">
                  {events.length} event{events.length === 1 ? '' : 's'}
                </p>
              </div>

              {visibleEvents.length > 0 ? (
                <EventGrid events={visibleEvents} onBook={handleBook} />
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-violet-500/10">
                    <CalendarDays className="h-5 w-5 text-violet-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">No events found</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Try changing or clearing your filters.
                  </p>
                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="mt-5 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <BookingModal
        key={selectedEvent?.id ?? 'closed'}
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={refresh}
      />
    </div>
  )
}
