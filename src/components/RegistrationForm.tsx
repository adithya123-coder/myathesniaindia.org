'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { ClassPackage } from './PackageList'

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void }
  }
}

export function RegistrationForm() {
  const [packages, setPackages] = useState<ClassPackage[]>([])
  const [loadingPackages, setLoadingPackages] = useState(true)
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [urgent, setUrgent] = useState(false)

  useEffect(() => {
    fetch('/api/packages')
      .then((response) => response.json())
      .then((data: { packages?: ClassPackage[] }) => setPackages(data.packages ?? []))
      .catch(() => setPackages([]))
      .finally(() => setLoadingPackages(false))
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('')
    setUrgent(false)
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    const emergencySymptoms = String(form.get('emergencySymptoms') ?? '')
    if (emergencySymptoms !== 'none') {
      setUrgent(true)
      setStatus(
        'Breathing difficulty, severe swallowing problems, or rapidly worsening weakness require immediate medical attention. Call 112 in India.',
      )
      setSubmitting(false)
      return
    }

    const body = {
      fullName: form.get('fullName'),
      mobile: form.get('mobile'),
      email: form.get('email'),
      city: form.get('city'),
      selectedPackage: form.get('selectedPackage'),
      emergencySymptoms,
      medicalClearance: form.get('medicalClearance') === 'on',
      privacyConsent: form.get('privacyConsent') === 'on',
    }

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = (await response.json()) as {
        error?: string
        message?: string
        urgent?: boolean
        configurationPending?: boolean
        key?: string
        orderID?: string
        amount?: number
        currency?: string
        registrationCode?: string
        packageName?: string
        participant?: { name: string; mobile: string; email?: string }
      }
      if (!response.ok) {
        setUrgent(Boolean(result.urgent))
        setStatus(result.message ?? result.error ?? 'Registration could not be completed.')
        return
      }

      if (!result.key || !result.orderID || !result.registrationCode) {
        setStatus('Payment could not be initialized. No payment has been taken.')
        return
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://checkout.razorpay.com/v1/checkout.js'
          script.onload = () => resolve()
          script.onerror = () => reject(new Error('Checkout could not load.'))
          document.body.appendChild(script)
        })
      }

      const checkout = new window.Razorpay!({
        key: result.key,
        order_id: result.orderID,
        amount: result.amount,
        currency: result.currency,
        name: 'Steady Within',
        description: result.packageName,
        prefill: result.participant,
        theme: { color: '#284C3C' },
        handler: async (payment: Record<string, string>) => {
          const verification = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payment, registrationCode: result.registrationCode }),
          })
          const verified = (await verification.json()) as { redirect?: string; error?: string }
          if (verification.ok && verified.redirect) {
            window.location.assign(verified.redirect)
          } else {
            setStatus(
              verified.error ??
                'Payment is being verified. Do not retry payment; contact support if this persists.',
            )
          }
        },
      })
      checkout.open()
    } catch {
      setStatus('We could not connect to secure checkout. No payment has been taken.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="registration-form">
      <div className="form-section">
        <div className="step-label">
          <span>1</span> Your details
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="field">
            <span>Full name *</span>
            <input name="fullName" required minLength={2} autoComplete="name" />
          </label>
          <label className="field">
            <span>Mobile number *</span>
            <input
              name="mobile"
              required
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
            />
          </label>
          <label className="field">
            <span>
              Email address <small>(optional)</small>
            </span>
            <input name="email" type="email" autoComplete="email" />
          </label>
          <label className="field">
            <span>City *</span>
            <input name="city" required minLength={2} autoComplete="address-level2" />
          </label>
        </div>
      </div>

      <div className="form-section">
        <div className="step-label">
          <span>2</span> Select a class package
        </div>
        <label className="field">
          <span>Available package *</span>
          <select
            name="selectedPackage"
            required
            disabled={loadingPackages || packages.length === 0}
          >
            <option value="">
              {loadingPackages
                ? 'Loading packages…'
                : packages.length
                  ? 'Choose a package'
                  : 'No package is currently published'}
            </option>
            {packages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — ₹{item.price.toLocaleString('en-IN')} — {item.duration}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-section">
        <div className="step-label">
          <span>3</span> Safety check
        </div>
        <div className="safety-note">
          This check is not a diagnosis. If symptoms are severe or worsening, enrollment pauses so
          you can seek appropriate medical care.
        </div>
        <label className="field mt-5">
          <span>Are you currently experiencing any of the following? *</span>
          <select name="emergencySymptoms" required>
            <option value="">Select one</option>
            <option value="none">No severe or rapidly worsening symptoms</option>
            <option value="breathing">Severe or worsening breathing difficulty</option>
            <option value="swallowing">Severe or worsening swallowing difficulty</option>
            <option value="weakness">Rapidly worsening weakness</option>
          </select>
        </label>
        <label className="check-field">
          <input name="medicalClearance" type="checkbox" required />
          <span>
            I have discussed exercise suitability with my treating neurologist and have appropriate
            medical clearance to participate.
          </span>
        </label>
        <label className="check-field">
          <input name="privacyConsent" type="checkbox" required />
          <span>
            I agree to the <Link href="/privacy">Privacy Policy</Link> and{' '}
            <Link href="/terms">Class Terms</Link>.
          </span>
        </label>
      </div>

      {status && (
        <div role="alert" className={urgent ? 'alert alert-urgent' : 'alert'}>
          <strong>{urgent ? 'Seek urgent medical care' : 'Registration update'}</strong>
          <p>{status}</p>
        </div>
      )}

      <button
        type="submit"
        className="button button-primary w-full md:w-auto"
        disabled={submitting || packages.length === 0}
      >
        {submitting ? 'Preparing secure checkout…' : 'Continue to Payment'}
      </button>
      <p className="mt-4 text-xs leading-5 text-[#718078]">
        Secure payment is processed by Razorpay. We never collect your UPI PIN or payment password.
        Payment is confirmed only after server verification.
      </p>
    </form>
  )
}
