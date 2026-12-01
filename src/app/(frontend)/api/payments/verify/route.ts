import { getPayload } from 'payload'

import config from '@payload-config'
import { verifyPaymentSignature } from '@/lib/razorpay'

export async function POST(request: Request) {
  const input = (await request.json().catch(() => null)) as {
    razorpay_order_id?: unknown
    razorpay_payment_id?: unknown
    razorpay_signature?: unknown
    registrationCode?: unknown
  } | null
  const orderID = typeof input?.razorpay_order_id === 'string' ? input.razorpay_order_id : ''
  const paymentID = typeof input?.razorpay_payment_id === 'string' ? input.razorpay_payment_id : ''
  const signature = typeof input?.razorpay_signature === 'string' ? input.razorpay_signature : ''
  const registrationCode = typeof input?.registrationCode === 'string' ? input.registrationCode : ''

  if (!orderID || !paymentID || !signature || !registrationCode) {
    return Response.json({ error: 'Incomplete payment response.' }, { status: 400 })
  }
  if (!verifyPaymentSignature(orderID, paymentID, signature)) {
    return Response.json({ error: 'Payment verification failed.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const registrations = await payload.find({
    collection: 'registrations',
    where: {
      and: [
        { registrationCode: { equals: registrationCode } },
        { gatewayOrderId: { equals: orderID } },
      ],
    },
    limit: 1,
    overrideAccess: true,
  })
  const registration = registrations.docs[0]
  if (!registration) return Response.json({ error: 'Registration not found.' }, { status: 404 })

  await payload.update({
    collection: 'registrations',
    id: registration.id,
    data: {
      paymentStatus: 'successful',
      gatewayPaymentId: paymentID,
      paidAt: new Date().toISOString(),
    },
    overrideAccess: true,
  })
  const payments = await payload.find({
    collection: 'payments',
    where: { gatewayOrderId: { equals: orderID } },
    limit: 1,
    overrideAccess: true,
  })
  if (payments.docs[0]) {
    await payload.update({
      collection: 'payments',
      id: payments.docs[0].id,
      data: {
        gatewayPaymentId: paymentID,
        status: 'successful',
        signatureVerified: true,
      },
      overrideAccess: true,
    })
  }

  return Response.json({ ok: true, redirect: `/registration-confirmed/${registrationCode}` })
}
