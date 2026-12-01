'use client'

import Link from 'next/link'
import { useState } from 'react'

export function ResetPasswordForm({ token }: { token: string }) {
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    if (password !== String(form.get('confirm') ?? '')) {
      setMessage('The two passwords do not match.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/account/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setMessage(result.error ?? 'The password could not be reset.')
        return
      }
      setDone(true)
    } catch {
      setMessage('We could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="soft-panel !p-6 text-center sm:!p-8">
        <p className="font-serif text-2xl text-[#284c3c]">Password updated</p>
        <p className="mt-2 text-sm text-[#5d6b63]">You can now sign in with your new password.</p>
        <Link href="/login" className="button button-primary mt-6 w-full">
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="soft-panel !p-6 sm:!p-8">
      <div className="grid gap-5">
        <label className="field">
          <span>New password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </label>
        <label className="field">
          <span>Confirm new password</span>
          <input
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
        </label>
      </div>
      {message && (
        <p role="status" className="mt-4 text-sm leading-6 text-[#8f332b]">
          {message}
        </p>
      )}
      <button type="submit" disabled={busy} className="button button-primary mt-6 w-full">
        {busy ? 'Saving…' : 'Set New Password'}
      </button>
    </form>
  )
}
