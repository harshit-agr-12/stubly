export interface Event {
  id: string
  eventCode: string
  name: string
  venue: string
  category: string
  startsAt: string
  ticketPrice: string
  totalSeats: number
  availableSeats: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}
