import api from './api'
import type { Booking } from '../types/booking'

export async function getMyBookings(): Promise<Booking[]> {
  const { data } = await api.get<{ message: string; bookings: Booking[] }>('/bookings/me')
  return data.bookings
}

export async function cancelBooking(id: string): Promise<Booking> {
  const { data } = await api.post<{ message: string; booking: Booking }>(
    `/bookings/${id}/cancel`
  )
  return data.booking
}
