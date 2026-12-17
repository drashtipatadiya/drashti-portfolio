import { useEffect, useState } from 'react'

function computeGreeting(timeZone: string) {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', hour12: false }).format(
      new Date(),
    ),
  )

  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 21) return 'Good evening'
  return 'Good night'
}

export function useGreeting(timeZone: string) {
  const [greeting, setGreeting] = useState(() => computeGreeting(timeZone))

  useEffect(() => {
    const id = window.setInterval(() => setGreeting(computeGreeting(timeZone)), 60_000)
    return () => window.clearInterval(id)
  }, [timeZone])

  return greeting
}
