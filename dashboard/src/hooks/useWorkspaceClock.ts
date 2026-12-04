import { useEffect, useState } from 'react'

type WorkspaceClock = {
  now: Date
  timeZone: string
  dateLabel: string
  timeLabel: string
  greeting: string
}

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning.'
  if (hour < 17) return 'Good afternoon.'
  return 'Good evening.'
}

function readClock(): WorkspaceClock {
  const now = new Date()
  const timeZone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time'

  return {
    now,
    timeZone,
    dateLabel: new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now),
    timeLabel: new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(now),
    greeting: getGreeting(now.getHours()),
  }
}

/**
 * Reads the device's current local date, time and timezone.
 * Refreshes every 30 seconds and when the browser tab regains focus.
 */
export function useWorkspaceClock(): WorkspaceClock {
  const [clock, setClock] = useState<WorkspaceClock>(readClock)

  useEffect(() => {
    const update = () => setClock(readClock())
    update()

    const intervalId = window.setInterval(update, 30_000)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return clock
}
