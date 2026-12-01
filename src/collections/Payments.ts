import type { CollectionConfig } from 'payload'

import { isPayloadAdmin } from '@/access/isPayloadAdmin'

export const Payments: CollectionConfig = {
  slug: 'payments',
  admin: {
    group: 'Payments',
    useAsTitle: 'gatewayOrderId',
    defaultColumns: ['gatewayOrderId', 'amount', 'status', 'updatedAt'],
  },
  access: {
    create: () => false,
    delete: () => false,
    read: isPayloadAdmin,
    update: () => false,
  },
  fields: [
    {
      name: 'registration',
      type: 'relationship',
      relationTo: 'registrations',
      required: true,
      index: true,
    },
    { name: 'gatewayOrderId', type: 'text', required: true, unique: true, index: true },
    { name: 'gatewayPaymentId', type: 'text', index: true },
    { name: 'amount', type: 'number', required: true },
    { name: 'currency', type: 'text', defaultValue: 'INR', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'successful', 'failed', 'refunded'],
    },
    { name: 'signatureVerified', type: 'checkbox', defaultValue: false },
    { name: 'providerEventId', type: 'text' },
  ],
  versions: false,
}
