import type { Event } from '../types/event'
import { EventCard } from './EventCard'

interface EventGridProps {
  events: Event[]
  onBook: (event: Event) => void
}

export function EventGrid({ events, onBook }: EventGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => <EventCard key={event.id} event={event} onBook={onBook} />)}
    </div>
  )
}
