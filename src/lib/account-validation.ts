const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export const isEmail = (value: string) => value.length <= 254 && emailPattern.test(value)

export const passwordError = (value: unknown) => {
  if (typeof value !== 'string' || value.length < 8)
    return 'Use a password of at least 8 characters.'
  if (value.length > 128) return 'Use a password of 128 characters or fewer.'
  return null
}

export async function readJSON(request: Request) {
  return (await request.json().catch(() => null)) as Record<string, unknown> | null
}
