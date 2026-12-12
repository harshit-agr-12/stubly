import type { Event } from '../types/event'

export const formatEventDate = (date: string): string =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date))

export const formatEventTime = (date: string): string =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))

export const formatPrice = (value: number | string): string => {
  const amount = Number(value)

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

export const hasEventStarted = (event: Event): boolean =>
  new Date(event.startsAt).getTime() <= Date.now()

export const isEventSoldOut = (event: Event): boolean => event.availableSeats <= 0

export const isEventBookable = (event: Event): boolean =>
  !hasEventStarted(event) && !isEventSoldOut(event)

const categoryImages: Record<string, string> = {
  concert:
    'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1600&q=85',
  conference:
    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85',
  sports:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=85',
  theatre:
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1600&q=85',
}

const fallbackImage =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=85'

export const getEventImage = (event: Event): string =>
  categoryImages[event.category.trim().toLowerCase()] ?? fallbackImage

export const getEventDescription = (event: Event): string =>
  `Join us for ${event.name} at ${event.venue}. Reserve your seats for this ${event.category.toLowerCase()} experience before they are gone.`

export const toDateTimeLocal = (iso: string): string => {
  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const pad = (value: number) => String(value).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
