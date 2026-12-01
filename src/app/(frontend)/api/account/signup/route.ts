import { getPayload } from 'payload'

import config from '@payload-config'
import { clean, isEmail, passwordError, readJSON } from '@/lib/account-validation'
import { appAuth } from '@/lib/app-auth'

export async function POST(request: Request) {
  const input = await readJSON(request)
  const name = clean(input?.name)
  const email = clean(input?.email).toLowerCase()
  const password = input?.password

  if (name.length < 2 || name.length > 120) {
    return Response.json({ error: 'Enter your full name.' }, { status: 400 })
  }
  if (!isEmail(email))
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })
  const weak = passwordError(password)
  if (weak) return Response.json({ error: weak }, { status: 400 })

  const payload = await getPayload({ config })
  try {
    // Only allowlisted fields are written; public signup cannot set anything else.
    await payload.create({
      collection: 'users',
      data: { email, password: password as string, name },
      overrideAccess: true,
    })
  } catch {
    return Response.json(
      { error: 'We could not create that account. Try signing in if you already have one.' },
      { status: 400 },
    )
  }

  const session = await payload.login({
    collection: 'users',
    data: { email, password: password as string },
  })
  if (!session.token)
    return Response.json({ error: 'Account created. Please sign in.' }, { status: 200 })
  await appAuth.setSession(session.token, session.exp)
  return Response.json({ ok: true })
}
