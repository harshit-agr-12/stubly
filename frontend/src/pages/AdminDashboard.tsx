import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  PlusCircle,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react'
import { AddSeatsModal } from '../features/admin/components/AddSeatsModal'
import { EventFormModal } from '../features/admin/components/EventFormModal'
import { deleteEvent, getUpcomingEvents } from '../services/eventsService'
import { getErrorMessage } from '../services/api'
import type { Event } from '../types/event'
import {
  formatEventDate,
  formatEventTime,
  formatPrice,
  isEventSoldOut,
} from '../utils/eventUtils'

type FormState = { mode: 'create' } | { mode: 'edit'; event: Event }

export default function AdminDashboard() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [seatsTarget, setSeatsTarget] = useState<Event | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    getUpcomingEvents()
      .then((data) => {
        if (!active) return
        setEvents(data)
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

  const stats = useMemo(() => {
    return {
      available: events.reduce((total, event) => total + event.availableSeats, 0),
      soldOut: events.filter(isEventSoldOut).length,
    }
  }, [events])

  const handleSaved = (message: string) => {
    setForm(null)
    setSeatsTarget(null)
    setActionError(null)
    setFeedback(message)
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  const handleDelete = async (event: Event) => {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) {
      return
    }

    setDeletingId(event.id)
    setActionError(null)
    setFeedback(null)

    try {
      await deleteEvent(event.id)
      setFeedback(`Deleted “${event.name}”.`)
      setLoading(true)
      setReloadKey((key) => key + 1)
    } catch (deleteError) {
      setActionError(getErrorMessage(deleteError))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 lg:px-8 lg:pt-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-violet-400">
              Admin console
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Manage Events</h1>
            <p className="mt-3 text-base text-slate-400">
              Create events, adjust capacity, and keep the lineup up to date.
            </p>
          </div>
          <button
            onClick={() => setForm({ mode: 'create' })}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> New event
          </button>
        </header>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <StatCard label="Upcoming events" value={String(events.length)} icon={<CalendarDays className="h-4 w-4" />} />
          <StatCard label="Seats available" value={String(stats.available)} icon={<Users className="h-4 w-4" />} />
          <StatCard label="Sold out" value={String(stats.soldOut)} icon={<Ticket className="h-4 w-4" />} />
        </div>

        {feedback && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {actionError && (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {loading ? (
          <div className="mt-8 space-y-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-2xl bg-[#151b2e]" />
            ))}
          </div>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-red-400/20 bg-red-500/5 p-10 text-center">
            <h2 className="text-xl font-bold">We couldn't load events</h2>
            <p className="mt-2 text-sm text-slate-400">{error}</p>
            <button
              onClick={handleRetry}
              className="mt-5 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold"
            >
              Try again
            </button>
          </section>
        ) : events.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-20 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-violet-500/10">
              <CalendarDays className="h-6 w-6 text-violet-400" />
            </div>
            <h2 className="mt-5 text-xl font-bold">No upcoming events</h2>
            <p className="mt-2 text-sm text-slate-400">Create your first event to get started.</p>
            <button
              onClick={() => setForm({ mode: 'create' })}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-400"
            >
              <Plus className="h-4 w-4" /> New event
            </button>
          </section>
        ) : (
          <div className="mt-6 space-y-3">
            {events.map((event) => {
              const deleting = deletingId === event.id
              const soldOut = isEventSoldOut(event)

              return (
                <article
                  key={event.id}
                  className="rounded-2xl border border-white/8 bg-[#121729] p-5 transition hover:border-white/15"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-violet-400">
                          {event.eventCode}
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                          {event.category}
                        </span>
                        {soldOut && (
                          <span className="rounded-full border border-red-400/20 bg-red-500/10 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                            Sold out
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 truncate text-lg font-bold text-white">{event.name}</h2>
                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-slate-500" /> {event.venue}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4 text-slate-500" />
                          {formatEventDate(event.startsAt)} · {formatEventTime(event.startsAt)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Ticket className="h-4 w-4 text-slate-500" />
                          {formatPrice(event.ticketPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                      <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wide text-slate-500">Seats</p>
                        <p className="text-sm font-bold text-white">
                          {event.availableSeats}
                          <span className="text-slate-500"> / {event.totalSeats}</span>
                        </p>
                      </div>

                      <button
                        onClick={() => setSeatsTarget(event)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
                      >
                        <PlusCircle className="h-4 w-4" /> Add seats
                      </button>
                      <button
                        onClick={() => setForm({ mode: 'edit', event })}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(event)}
                        disabled={deleting}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3 text-sm font-semibold text-red-300 transition hover:border-red-400/50 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {deleting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        {deleting ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {form && (
        <EventFormModal
          key={form.mode === 'edit' ? form.event.id : 'create'}
          mode={form.mode}
          event={form.mode === 'edit' ? form.event : null}
          onClose={() => setForm(null)}
          onSaved={() => handleSaved(form.mode === 'create' ? 'Event created.' : 'Event updated.')}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          key={seatsTarget.id}
          event={seatsTarget}
          onClose={() => setSeatsTarget(null)}
          onSaved={() => handleSaved('Seats added.')}
        />
      )}
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#121729] p-4">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
        {icon}
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  )
}
