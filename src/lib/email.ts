import 'server-only'

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)

// Sends transactional email through Resend's HTTP API. No message is "sent" unless the provider accepts it.
export async function sendEmail(input: {
  to: string
  subject: string
  html: string
  text: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey || !from) throw new Error('Email is not configured.')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, ...input }),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('The email could not be sent.')
}
