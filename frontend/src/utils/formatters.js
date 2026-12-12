export function formatPrice(amount) {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatPhoneInput(raw) {
  let digits = raw.replace(/\D/g, '')
  if (!digits.startsWith('998')) {
    if (digits.startsWith('8') && digits.length > 9) {
      digits = '998' + digits.slice(1)
    } else if (!digits) {
      return '+998 '
    } else {
      digits = '998' + digits
    }
  }
  digits = digits.slice(0, 12)
  const rest = digits.slice(3)
  let formatted = '+998'
  if (rest.length > 0) formatted += ' ' + rest.slice(0, 2)
  if (rest.length > 2) formatted += ' ' + rest.slice(2, 5)
  if (rest.length > 5) formatted += ' ' + rest.slice(5, 7)
  if (rest.length > 7) formatted += ' ' + rest.slice(7, 9)
  return formatted
}

export function generateBookingCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `#MB-2026-${num}`
}

export function addMinutesToTime(timeStr, minutesToAdd = 10) {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return timeStr || ''
  const [hh, mm] = timeStr.split(':').map(Number)
  const total = hh * 60 + mm + minutesToAdd
  const outH = String(Math.floor(total / 60) % 24).padStart(2, '0')
  const outM = String(total % 60).padStart(2, '0')
  return `${outH}:${outM}`
}

export function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getOffsetIsoDate(daysOffset = 0) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + daysOffset)
  return toIsoDate(d)
}

export function formatDisplayDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}
