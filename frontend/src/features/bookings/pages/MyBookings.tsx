import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react'
import { cancelBooking, getMyBookings } from '../../../services/bookingsService'
import { getErrorMessage } from '../../../services/api'
import type { Booking } from '../../../types/booking'
import {
  formatEventDate,
  formatEventTime,
  formatPrice,
  getEventImage,
  hasEventStarted,
} from '../../../utils/eventUtils'

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    getMyBookings()
      .then((data) => {
        if (!active) return
        setBookings(data)
        setError(null)
      })
      .catch((fetchError: unknown) => {
        if (!active) return
        setError(getErrorMessage(fetchError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  const summary = useMemo(() => {
    return bookings.reduce(
      (accumulator, booking) => ({
        tickets: accumulator.tickets + booking.tickets,
        spent: accumulator.spent + Number(booking.totalPrice),
      }),
      { tickets: 0, spent: 0 }
    )
  }, [bookings])

  const handleCancel = async (booking: Booking) => {
    const name = booking.event?.name ?? 'this event'

    if (!window.confirm(`Cancel ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} for ${name}?`)) {
      return
    }

    setCancellingId(booking.id)
    setActionError(null)

    try {
      await cancelBooking(booking.id)
      setBookings((current) => current.filter((item) => item.id !== booking.id))
    } catch (cancelError) {
      setActionError(getErrorMessage(cancelError))
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-10 lg:px-8 lg:pt-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">
              Your tickets
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">My Bookings</h1>
            <p className="mt-3 text-base text-slate-400">
              Manage the experiences you have reserved.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
          >
            Browse events
          </Link>
        </header>

        {!loading && !error && bookings.length > 0 && (
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <StatCard label="Active bookings" value={String(bookings.length)} />
            <StatCard label="Tickets reserved" value={String(summary.tickets)} />
            <StatCard label="Total spent" value={formatPrice(summary.spent)} />
          </div>
        )}

        {actionError && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-44 animate-pulse rounded-2xl bg-[#151b2e]" />
            ))}
          </div>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-red-400/20 bg-red-500/5 p-10 text-center">
            <h2 className="text-xl font-bold">We couldn't load your bookings</h2>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
            <button
              onClick={handleRetry}
              className="mt-5 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold"
            >
              Try again
            </button>
          </section>
        ) : bookings.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-20 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-violet-500/10">
              <Ticket className="h-6 w-6 text-violet-400" />
            </div>
            <h2 className="mt-5 text-xl font-bold">No bookings yet</h2>
            <p className="mt-2 text-sm text-slate-400">
              When you reserve tickets, they will appear here.
            </p>
            <Link
              to="/events"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-400"
            >
              Find an event
            </Link>
          </section>
        ) : (
          <div className="mt-6 space-y-4">
            {bookings.map((booking) => {
              const event = booking.event
              const started = event ? hasEventStarted(event) : true
              const cancelling = cancellingId === booking.id

              return (
                <article
                  key={booking.id}
                  className="overflow-hidden rounded-2xl border border-white/8 bg-[#121729]"
                >
                  <div className="flex flex-col sm:flex-row">
                    {event && (
                      <div className="relative h-36 shrink-0 overflow-hidden sm:h-auto sm:w-48">
                        <img
                          src={getEventImage(event)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-r from-transparent to-[#121729]/60 sm:bg-linear-to-r" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                            {booking.status}
                          </span>
                          <span className="text-xs text-slate-500">
                            Booked {formatEventDate(booking.createdAt)}
                          </span>
                        </div>
                        <h2 className="mt-2 truncate text-lg font-bold text-white">
                          {event?.name ?? 'Event'}
                        </h2>
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-400">
                          {event && (
                            <>
                              <span className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-slate-500" />
                                {event.venue}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <CalendarDays className="h-4 w-4 text-slate-500" />
                                {formatEventDate(event.startsAt)} · {formatEventTime(event.startsAt)}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                          <span className="text-slate-400">
                            <strong className="text-white">{booking.tickets}</strong> ticket
                            {booking.tickets > 1 ? 's' : ''}
                          </span>
                          <span className="text-slate-400">
                            Total <strong className="text-white">{formatPrice(booking.totalPrice)}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                        <button
                          onClick={() => handleCancel(booking)}
                          disabled={started || cancelling}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-4 text-sm font-semibold text-red-300 transition hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-200 disabled:cursor-not-allowed disabled:border-white/8 disabled:bg-white/3 disabled:text-slate-600"
                        >
                          {cancelling ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          {cancelling ? 'Cancelling…' : 'Cancel booking'}
                        </button>
                        {started && (
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" /> Event already started
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-[#121729] p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  )
}
