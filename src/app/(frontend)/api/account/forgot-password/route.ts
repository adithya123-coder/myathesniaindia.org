import { getPayload } from 'payload'

import config from '@payload-config'
import { clean, isEmail, readJSON } from '@/lib/account-validation'
import { emailConfigured, sendEmail } from '@/lib/email'

const genericReply = {
  ok: true,
  message: 'If an account exists for that email, a password reset link has been sent.',
}

export async function POST(request: Request) {
  const input = await readJSON(request)
  const email = clean(input?.email).toLowerCase()
  if (!isEmail(email))
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })

  if (!emailConfigured()) {
    return Response.json(
      { error: 'Password reset email is not set up yet. Please contact the trainer for help.' },
      { status: 503 },
    )
  }

  const payload = await getPayload({ config })
  try {
    // The token is emailed only; it is never returned to the browser.
    const token = await payload.forgotPassword({
      collection: 'users',
      data: { email },
      disableEmail: true,
    })
    if (token) {
      const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const link = `${base}/reset-password?token=${encodeURIComponent(token)}`
      await sendEmail({
        to: email,
        subject: 'Reset your Steady Within password',
        text: `Use this link to choose a new password (valid for 1 hour): ${link}\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>Use the link below to choose a new password. It is valid for 1 hour.</p><p><a href="${link}">Reset your password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
      })
    }
  } catch {
    // Same response whether or not the account exists.
  }
  return Response.json(genericReply)
}
