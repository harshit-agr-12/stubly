import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, Plus, X } from 'lucide-react'
import type { Event } from '../../../types/event'
import { addSeatsToEvent } from '../../../services/eventsService'
import { getErrorMessage } from '../../../services/api'

interface AddSeatsModalProps {
  event: Event
  onClose: () => void
  onSaved: () => void
}

export function AddSeatsModal({ event, onClose, onSaved }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('10')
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

    const amount = Number(seats)

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Enter a whole number greater than 0.')
      return
    }

    setSubmitting(true)

    try {
      await addSeatsToEvent(event.id, amount)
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
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121729] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">
              Capacity
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">Add seats</h2>
            <p className="mt-1 text-sm text-slate-400">{event.name}</p>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-slate-400 transition hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Total seats</p>
            <p className="mt-1 text-xl font-bold text-white">{event.totalSeats}</p>
          </div>
          <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Available</p>
            <p className="mt-1 text-xl font-bold text-white">{event.availableSeats}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="seats"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Seats to add
            </label>
            <input
              id="seats"
              type="number"
              min="1"
              step="1"
              value={seats}
              onChange={(changeEvent) => setSeats(changeEvent.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#0f1527] px-3 text-sm text-white outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
              required
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {submitting ? 'Adding…' : 'Add seats'}
          </button>
        </form>
      </div>
    </div>
  )
}
