import type { Event } from './event'

export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export interface Booking {
  id: string
  userId: string
  eventId: string
  tickets: number
  totalPrice: string
  status: BookingStatus
  createdAt: string
  updatedAt: string
  event?: Event
}
