import type { Event } from '../types/event'

export const formatEventDate = (date: string): string =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))

export const formatEventTime = (date: string): string =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))

export const hasEventStarted = (event: Event): boolean =>
  new Date(event.startDate).getTime() <= Date.now()
