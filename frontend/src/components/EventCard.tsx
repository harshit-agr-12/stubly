import { CalendarDays, MapPin, Users } from 'lucide-react'
import type { Event } from '../types/event'
import { formatEventDate, formatEventTime, hasEventStarted } from '../utils/eventUtils'

interface EventCardProps {
  event: Event
  onBook: (event: Event) => void
}

export function EventCard({ event, onBook }: EventCardProps) {
  const soldOut = event.availableSeats === 0
  const started = hasEventStarted(event)
  const unavailable = soldOut || started

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/8 bg-[#121729] transition duration-300 hover:-translate-y-1 hover:border-violet-400/25 hover:shadow-2xl hover:shadow-black/20">
      <div className="relative h-48 overflow-hidden">
        <img src={event.imageUrl} alt={event.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-[#121729] via-transparent to-transparent" />
        {soldOut ? (
          <span className="absolute right-3 top-3 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white">Sold out</span>
        ) : started ? (
          <span className="absolute right-3 top-3 rounded-full bg-slate-700 px-3 py-1.5 text-xs font-bold text-white">Started</span>
        ) : (
          <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-[#0b1020]/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">{event.category}</span>
        )}
      </div>

      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          {!soldOut && !started && <span className="text-xs font-semibold text-violet-400">{event.category}</span>}
          <span className="ml-auto text-sm font-bold text-white">${event.price}</span>
        </div>
        <h3 className="line-clamp-1 text-lg font-bold text-white">{event.name}</h3>
        <div className="mt-4 space-y-2 text-sm text-slate-400">
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-slate-500" /><span className="truncate">{event.venue}, {event.city}</span></p>
          <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0 text-slate-500" />{formatEventDate(event.startDate)} · {formatEventTime(event.startDate)}</p>
          <p className="flex items-center gap-2"><Users className="h-4 w-4 shrink-0 text-slate-500" />{soldOut ? 'No seats remaining' : `${event.availableSeats} seats available`}</p>
        </div>
        <button
          type="button"
          disabled={unavailable}
          onClick={() => onBook(event)}
          className="mt-5 h-11 w-full rounded-xl border border-violet-400/25 bg-violet-500/12 text-sm font-bold text-violet-200 transition hover:border-violet-400/50 hover:bg-violet-500 hover:text-white disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-white/3 disabled:text-slate-600"
        >
          {soldOut ? 'Sold Out' : started ? 'Event Started' : 'Book Tickets'}
        </button>
      </div>
    </article>
  )
}
