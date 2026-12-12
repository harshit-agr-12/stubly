import api from './api'
import type { Event } from '../types/event'
import type { Booking } from '../types/booking'

export interface EventSearchParams {
  name?: string
  venue?: string
  category?: string
  dateFrom?: string
  dateTo?: string
  minPrice?: number
  maxPrice?: number
}

export interface CreateEventPayload {
  eventCode: string
  name: string
  venue: string
  category: string
  startsAt: string
  ticketPrice: number
  totalSeats: number
  availableSeats: number
}

export type UpdateEventPayload = Partial<Omit<CreateEventPayload, 'totalSeats' | 'availableSeats'>>

export async function getUpcomingEvents(): Promise<Event[]> {
  const { data } = await api.get<{ message: string; events: Event[] }>('/events')
  return data.events
}

export async function searchEvents(params: EventSearchParams): Promise<Event[]> {
  const { data } = await api.get<{ message: string; events: Event[] }>('/events/search', {
    params,
  })
  return data.events
}

export async function createEvent(payload: CreateEventPayload): Promise<Event> {
  const { data } = await api.post<{ message: string; event: Event }>('/events', payload)
  return data.event
}

export async function updateEvent(id: string, payload: UpdateEventPayload): Promise<Event> {
  const { data } = await api.put<{ message: string; event: Event }>(`/events/${id}`, payload)
  return data.event
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`)
}

export async function bookEvent(id: string, tickets: number): Promise<Booking> {
  const { data } = await api.post<{ message: string; booking: Booking }>(`/events/${id}/book`, {
    tickets,
  })
  return data.booking
}

export async function addSeatsToEvent(id: string, seats: number): Promise<Event> {
  const { data } = await api.post<{ message: string; event: Event }>(`/events/${id}/add-seats`, {
    seats,
  })
  return data.event
}
