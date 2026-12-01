export function normalizePhone(value: string) {
  const cleaned = value.trim().replace(/[^\d+]/g, '')
  if (cleaned.startsWith('+')) return cleaned
  if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`
  return cleaned
}

export function isValidPhone(value: string) {
  return /^\+[1-9]\d{9,14}$/.test(normalizePhone(value))
}
