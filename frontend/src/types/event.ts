export type EventCategory = 'Concert' | 'Conference' | 'Sports' | 'Theatre'

export interface Event {
  id: string
  name: string
  category: EventCategory
  venue: string
  city: string
  startDate: string
  endDate?: string
  price: number
  availableSeats: number
  imageUrl: string
  featured?: boolean
  description: string
}
