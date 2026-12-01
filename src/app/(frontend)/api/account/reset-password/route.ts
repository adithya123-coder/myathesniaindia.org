import { getPayload } from 'payload'

import config from '@payload-config'
import { clean, passwordError, readJSON } from '@/lib/account-validation'

export async function POST(request: Request) {
  const input = await readJSON(request)
  const token = clean(input?.token)
  const weak = passwordError(input?.password)
  if (!token) return Response.json({ error: 'This reset link is invalid.' }, { status: 400 })
  if (weak) return Response.json({ error: weak }, { status: 400 })

  const payload = await getPayload({ config })
  try {
    await payload.resetPassword({
      collection: 'users',
      data: { token, password: input?.password as string },
      overrideAccess: true,
    })
    return Response.json({ ok: true })
  } catch {
    return Response.json(
      { error: 'This reset link is invalid or has expired. Please request a new one.' },
      { status: 400 },
    )
  }
}
