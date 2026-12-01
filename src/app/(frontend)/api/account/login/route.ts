import { getPayload } from 'payload'

import config from '@payload-config'
import { clean, readJSON } from '@/lib/account-validation'
import { appAuth } from '@/lib/app-auth'

export async function POST(request: Request) {
  const input = await readJSON(request)
  const email = clean(input?.email).toLowerCase()
  const password = typeof input?.password === 'string' ? input.password : ''
  if (!email || !password) {
    return Response.json({ error: 'Enter your email and password.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  try {
    const session = await payload.login({ collection: 'users', data: { email, password } })
    if (!session.token || !session.user) throw new Error('No session')
    await appAuth.setSession(session.token, session.exp)
    await payload.update({
      collection: 'users',
      id: session.user.id,
      data: { lastLoginAt: new Date().toISOString() },
      overrideAccess: true,
    })
    return Response.json({ ok: true })
  } catch {
    return Response.json(
      { error: 'Incorrect email or password, or the account is temporarily locked.' },
      { status: 401 },
    )
  }
}
