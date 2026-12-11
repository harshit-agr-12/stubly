import { Check, Minus, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Event } from '../types/event'
import { formatEventDate, formatEventTime } from '../utils/eventUtils'

interface BookingModalProps {
  event: Event | null
  onClose: () => void
}

export function BookingModal({ event, onClose }: BookingModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    setQuantity(1)
    setConfirmed(false)
  }, [event])

  useEffect(() => {
    if (!event) return
    const handleKey = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [event, onClose])

  if (!event) return null

  const maxQuantity = Math.min(event.availableSeats, 8)

  const submitBooking = () => {
    // API integration point: replace this local confirmation with an Express booking request.
    setConfirmed(true)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#050712]/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="booking-title" onMouseDown={(mouseEvent) => { if (mouseEvent.target === mouseEvent.currentTarget) onClose() }}>
      <div className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#121729] shadow-2xl">
        {confirmed ? (
          <div className="p-8 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15"><Check className="h-8 w-8 text-emerald-400" /></div>
            <h2 id="booking-title" className="mt-5 text-2xl font-bold text-white">Reservation preview ready</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Your {quantity}-ticket reservation for <strong className="text-slate-200">{event.name}</strong> is ready to submit to the booking API.</p>
            <button onClick={onClose} className="mt-6 h-12 w-full rounded-xl bg-violet-500 text-sm font-bold text-white transition hover:bg-violet-400">Done</button>
          </div>
        ) : (
          <>
            <div className="relative h-44 overflow-hidden rounded-t-3xl">
              <img src={event.imageUrl} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-[#121729] to-transparent" />
              <button onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#0b1020]/70 text-white backdrop-blur-md" aria-label="Close booking modal"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">{event.category}</p>
              <h2 id="booking-title" className="mt-1 text-2xl font-bold text-white">{event.name}</h2>
              <p className="mt-2 text-sm text-slate-400">{formatEventDate(event.startDate)} · {formatEventTime(event.startDate)} · {event.venue}</p>

              <div className="mt-6 flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.03] p-4">
                <div><p className="text-sm font-semibold text-white">Ticket quantity</p><p className="mt-1 text-xs text-slate-500">Maximum {maxQuantity} tickets</p></div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 disabled:opacity-30" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                  <span className="w-5 text-center font-bold text-white">{quantity}</span>
                  <button onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))} disabled={quantity >= maxQuantity} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 disabled:opacity-30" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between border-t border-white/8 pt-5">
                <div><p className="text-sm text-slate-400">Total</p><p className="mt-1 text-xs text-slate-500">${event.price} × {quantity} ticket{quantity > 1 ? 's' : ''}</p></div>
                <p className="text-3xl font-bold text-white">${event.price * quantity}</p>
              </div>
              <button onClick={submitBooking} className="mt-6 h-12 w-full rounded-xl bg-linear-to-r from-violet-600 to-blue-500 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:brightness-110">Confirm reservation</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
