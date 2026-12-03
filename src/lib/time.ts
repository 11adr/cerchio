export const dateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const todayKey = () => dateKey(new Date())

export const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000)

/** Data `d` all'orario "HH:MM". */
export const atTime = (d: Date, hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  const x = new Date(d)
  x.setHours(h, m, 0, 0)
  return x
}

/** "8:42" */
export const clock = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString('it-IT', { hour: 'numeric', minute: '2-digit' })

/** "08:30" → "8:30" */
export const prettyTime = (hhmm: string) => hhmm.replace(/^0/, '')

/** "giovedì 3 dicembre" */
export const longDate = (d: Date = new Date()) =>
  d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })

/** "ieri", "lunedì 30 novembre" */
export const dayLabel = (iso: string) => {
  const d = new Date(iso)
  const k = dateKey(d)
  if (k === todayKey()) return 'oggi'
  const y = new Date()
  y.setDate(y.getDate() - 1)
  if (k === dateKey(y)) return 'ieri'
  return longDate(d)
}

/** Durata leggibile: "pochi minuti", "40 minuti", "3 ore", "11 ore e mezza". */
export const duration = (fromIso: string, to: Date = new Date()) => {
  const min = Math.max(0, Math.round((to.getTime() - new Date(fromIso).getTime()) / 60_000))
  if (min < 5) return 'pochi minuti'
  if (min < 60) return `${min} minuti`
  const h = Math.floor(min / 60)
  const rest = min % 60
  const hs = h === 1 ? 'un’ora' : `${h} ore`
  if (rest >= 25 && rest <= 35) return `${hs} e mezza`
  return hs
}

/** "adesso", "5 minuti fa", "2 ore fa" */
export const ago = (iso: string) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (min < 1) return 'adesso'
  if (min < 60) return `${min} ${min === 1 ? 'minuto' : 'minuti'} fa`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h === 1 ? 'un’ora' : `${h} ore`} fa`
  return dayLabel(iso)
}

/** Data tra `n` giorni, "YYYY-MM-DD". */
export const addDaysKey = (n: number, from: Date = new Date()) => {
  const d = new Date(from)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}

/** "YYYY-MM-DD" → "venerdì 11 dicembre" */
export const prettyDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return longDate(new Date(y, m - 1, d))
}
