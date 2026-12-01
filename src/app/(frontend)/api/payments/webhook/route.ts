import { getPayload } from 'payload'

import config from '@payload-config'
import { verifyWebhookSignature } from '@/lib/razorpay'

export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-razorpay-signature') ?? ''
  if (!verifyWebhookSignature(rawBody, signature)) {
    return Response.json({ error: 'Invalid signature.' }, { status: 401 })
  }

  const event = JSON.parse(rawBody) as {
    event?: string
    payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } }
  }
  const payment = event.payload?.payment?.entity
  if (!payment?.order_id || !payment.id) return Response.json({ received: true })

  const payload = await getPayload({ config })
  const registrations = await payload.find({
    collection: 'registrations',
    where: { gatewayOrderId: { equals: payment.order_id } },
    limit: 1,
    overrideAccess: true,
  })
  const registration = registrations.docs[0]
  if (!registration) return Response.json({ received: true })

  const nextStatus =
    event.event === 'payment.captured'
      ? 'successful'
      : event.event === 'payment.failed'
        ? 'failed'
        : event.event === 'refund.processed'
          ? 'refunded'
          : null
  if (!nextStatus) return Response.json({ received: true })

  await payload.update({
    collection: 'registrations',
    id: registration.id,
    data: {
      paymentStatus: nextStatus,
      gatewayPaymentId: payment.id,
      ...(nextStatus === 'successful' && !registration.paidAt
        ? { paidAt: new Date().toISOString() }
        : {}),
    },
    overrideAccess: true,
  })
  const payments = await payload.find({
    collection: 'payments',
    where: { gatewayOrderId: { equals: payment.order_id } },
    limit: 1,
    overrideAccess: true,
  })
  if (payments.docs[0]) {
    await payload.update({
      collection: 'payments',
      id: payments.docs[0].id,
      data: {
        gatewayPaymentId: payment.id,
        status: nextStatus,
        signatureVerified: true,
      },
      overrideAccess: true,
    })
  }
  return Response.json({ received: true })
}
