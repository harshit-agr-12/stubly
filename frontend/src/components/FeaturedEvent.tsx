import { ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react'
import type { Event } from '../types/event'
import {
  formatEventDate,
  formatEventTime,
  formatPrice,
  getEventDescription,
  getEventImage,
  isEventBookable,
} from '../utils/eventUtils'

interface FeaturedEventProps {
  event: Event
  onBook: (event: Event) => void
}

export function FeaturedEvent({ event, onBook }: FeaturedEventProps) {
  const available = isEventBookable(event)

  return (
    <section className="relative min-h-97.5 overflow-hidden rounded-3xl border border-white/8 bg-slate-900">
      <img src={getEventImage(event)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,12,28,.97)_0%,rgba(8,12,28,.82)_44%,rgba(8,12,28,.18)_100%)]" />
      <div className="relative flex min-h-97.5 max-w-2xl flex-col justify-end p-7 sm:p-10 lg:p-12">
        <span className="mb-5 w-fit rounded-full border border-violet-400/30 bg-violet-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">
          Featured event
        </span>
        <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          {event.name}
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
          {getEventDescription(event)}
        </p>
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-200">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-violet-400" />
            {event.venue}
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-violet-400" />
            {formatEventDate(event.startsAt)} · {formatEventTime(event.startsAt)}
          </span>
        </div>
        <div className="mt-7 flex items-center gap-4">
          <button
            type="button"
            disabled={!available}
            onClick={() => onBook(event)}
            className="flex h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#0b1020] transition hover:-translate-y-0.5 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {available ? 'Explore & book' : 'Unavailable'} <ArrowUpRight className="h-4 w-4" />
          </button>
          <div>
            <p className="text-xs text-slate-400">Tickets from</p>
            <p className="flex items-center gap-1 text-lg font-bold text-white">
              <Ticket className="h-4 w-4 text-violet-400" />
              {formatPrice(event.ticketPrice)}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
