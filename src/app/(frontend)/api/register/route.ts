import { getPayload } from 'payload'

import config from '@payload-config'
import { isValidPhone, normalizePhone } from '@/lib/phone'
import { createRazorpayOrder, razorpayConfigured } from '@/lib/razorpay'

type RegistrationInput = {
  fullName?: unknown
  mobile?: unknown
  email?: unknown
  city?: unknown
  selectedPackage?: unknown
  medicalClearance?: unknown
  privacyConsent?: unknown
  emergencySymptoms?: unknown
}

export async function POST(request: Request) {
  const input = (await request.json().catch(() => null)) as RegistrationInput | null
  if (!input) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const fullName = typeof input.fullName === 'string' ? input.fullName.trim() : ''
  const mobile = normalizePhone(typeof input.mobile === 'string' ? input.mobile : '')
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const city = typeof input.city === 'string' ? input.city.trim() : ''
  const selectedPackage = typeof input.selectedPackage === 'string' ? input.selectedPackage : ''
  const emergencySymptoms =
    typeof input.emergencySymptoms === 'string' ? input.emergencySymptoms : ''

  if (emergencySymptoms !== 'none') {
    return Response.json(
      {
        urgent: true,
        error:
          'Breathing difficulty, severe swallowing problems, or rapidly worsening weakness require immediate medical attention. Call 112 in India.',
      },
      { status: 422 },
    )
  }
  if (!input.medicalClearance) {
    return Response.json(
      { error: 'Please consult your treating neurologist before registering.' },
      { status: 422 },
    )
  }
  if (!input.privacyConsent) {
    return Response.json({ error: 'Privacy and class terms consent is required.' }, { status: 422 })
  }
  if (fullName.length < 2 || fullName.length > 120 || city.length < 2 || city.length > 100) {
    return Response.json({ error: 'Enter your full name and city.' }, { status: 400 })
  }
  if (!isValidPhone(mobile)) {
    return Response.json({ error: 'Enter a valid mobile number.' }, { status: 400 })
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  if (!selectedPackage) {
    return Response.json({ error: 'Select an available class package.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const registration = await payload.create({
    collection: 'registrations',
    data: {
      fullName,
      mobile,
      ...(email ? { email } : {}),
      city,
      selectedPackage,
      medicalClearance: true,
      privacyConsent: true,
      emergencySymptoms: 'none',
      paymentStatus: 'pending',
    },
    overrideAccess: false,
  })

  if (!razorpayConfigured()) {
    return Response.json(
      {
        configurationPending: true,
        registrationCode: registration.registrationCode,
        message:
          'Your details were saved securely. Online payment will open once the trainer activates Razorpay.',
      },
      { status: 503 },
    )
  }

  const order = await createRazorpayOrder({
    amount: registration.amount ?? 0,
    receipt: registration.registrationCode ?? String(registration.id),
    notes: { registrationCode: registration.registrationCode ?? '' },
  })

  await payload.update({
    collection: 'registrations',
    id: registration.id,
    data: { gatewayOrderId: order.id },
    overrideAccess: true,
  })
  await payload.create({
    collection: 'payments',
    data: {
      registration: registration.id,
      gatewayOrderId: order.id,
      amount: registration.amount ?? 0,
      currency: 'INR',
      status: 'pending',
    },
    overrideAccess: true,
  })

  return Response.json({
    key: process.env.RAZORPAY_KEY_ID,
    orderID: order.id,
    amount: order.amount,
    currency: order.currency,
    registrationCode: registration.registrationCode,
    participant: { name: fullName, mobile, email },
    packageName: registration.packageName,
  })
}
