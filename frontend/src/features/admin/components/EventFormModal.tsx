import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, X } from 'lucide-react'
import type { Event } from '../../../types/event'
import { createEvent, updateEvent } from '../../../services/eventsService'
import { getErrorMessage } from '../../../services/api'
import { toDateTimeLocal } from '../../../utils/eventUtils'

interface EventFormModalProps {
  mode: 'create' | 'edit'
  event?: Event | null
  onClose: () => void
  onSaved: () => void
}

const inputClass =
  'h-11 w-full rounded-xl border border-white/10 bg-[#0f1527] px-3 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10'

const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400'

export function EventFormModal({ mode, event, onClose, onSaved }: EventFormModalProps) {
  const [eventCode, setEventCode] = useState(event?.eventCode ?? '')
  const [name, setName] = useState(event?.name ?? '')
  const [venue, setVenue] = useState(event?.venue ?? '')
  const [category, setCategory] = useState(event?.category ?? '')
  const [startsAt, setStartsAt] = useState(event ? toDateTimeLocal(event.startsAt) : '')
  const [ticketPrice, setTicketPrice] = useState(event ? String(event.ticketPrice) : '')
  const [totalSeats, setTotalSeats] = useState(event ? String(event.totalSeats) : '')
  const [availableSeats, setAvailableSeats] = useState(
    event ? String(event.availableSeats) : ''
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleKey = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleSubmit = async (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault()
    setError(null)

    if (!eventCode.trim() || !name.trim() || !venue.trim() || !category.trim() || !startsAt) {
      setError('Please fill in every field.')
      return
    }

    const price = Number(ticketPrice)

    if (!Number.isFinite(price) || price <= 0) {
      setError('Ticket price must be greater than 0.')
      return
    }

    const startDate = new Date(startsAt)

    if (Number.isNaN(startDate.getTime())) {
      setError('Please choose a valid start date and time.')
      return
    }

    const basePayload = {
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      startsAt: startDate.toISOString(),
      ticketPrice: price,
    }

    if (mode === 'create') {
      const total = Number(totalSeats)
      const available = Number(availableSeats)

      if (!Number.isInteger(total) || total < 1) {
        setError('Total seats must be a whole number of at least 1.')
        return
      }

      if (!Number.isInteger(available) || available < 0 || available > total) {
        setError('Available seats must be between 0 and total seats.')
        return
      }
    }

    setSubmitting(true)

    try {
      if (mode === 'create') {
        await createEvent({
          ...basePayload,
          totalSeats: Number(totalSeats),
          availableSeats: Number(availableSeats),
        })
      } else if (event) {
        await updateEvent(event.id, basePayload)
      }

      onSaved()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#050712]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(mouseEvent) => {
        if (mouseEvent.target === mouseEvent.currentTarget) onClose()
      }}
    >
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#121729] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">
              {mode === 'create' ? 'Create' : 'Edit'}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {mode === 'create' ? 'Add a new event' : event?.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-slate-400 transition hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="eventCode">
                Event code
              </label>
              <input
                id="eventCode"
                value={eventCode}
                onChange={(changeEvent) => setEventCode(changeEvent.target.value)}
                placeholder="EVT-A1B2C3"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="category">
                Category
              </label>
              <input
                id="category"
                value={category}
                onChange={(changeEvent) => setCategory(changeEvent.target.value)}
                placeholder="Concert, Conference…"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="name">
              Event name
            </label>
            <input
              id="name"
              value={name}
              onChange={(changeEvent) => setName(changeEvent.target.value)}
              placeholder="Aurora Live at the Dome"
              className={inputClass}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="venue">
                Venue
              </label>
              <input
                id="venue"
                value={venue}
                onChange={(changeEvent) => setVenue(changeEvent.target.value)}
                placeholder="The Grand Dome"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="ticketPrice">
                Ticket price (₹)
              </label>
              <input
                id="ticketPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={ticketPrice}
                onChange={(changeEvent) => setTicketPrice(changeEvent.target.value)}
                placeholder="799.00"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="startsAt">
              Starts at
            </label>
            <input
              id="startsAt"
              type="datetime-local"
              value={startsAt}
              onChange={(changeEvent) => setStartsAt(changeEvent.target.value)}
              className={`${inputClass} [color-scheme:dark]`}
              required
            />
          </div>

          {mode === 'create' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="totalSeats">
                  Total seats
                </label>
                <input
                  id="totalSeats"
                  type="number"
                  min="1"
                  step="1"
                  value={totalSeats}
                  onChange={(changeEvent) => setTotalSeats(changeEvent.target.value)}
                  placeholder="250"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="availableSeats">
                  Available seats
                </label>
                <input
                  id="availableSeats"
                  type="number"
                  min="0"
                  step="1"
                  value={availableSeats}
                  onChange={(changeEvent) => setAvailableSeats(changeEvent.target.value)}
                  placeholder="250"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          )}

          {mode === 'edit' && (
            <p className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-xs text-slate-400">
              Seat capacity is managed with the “Add seats” action so availability stays in sync.
            </p>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 rounded-xl border border-white/10 text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Saving…' : mode === 'create' ? 'Create event' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
