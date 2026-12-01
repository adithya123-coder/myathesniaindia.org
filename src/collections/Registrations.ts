import { randomUUID } from 'crypto'
import type { CollectionConfig } from 'payload'

import { isPayloadAdmin } from '@/access/isPayloadAdmin'

export const Registrations: CollectionConfig = {
  slug: 'registrations',
  admin: {
    group: 'Participants',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'mobile', 'packageName', 'paymentStatus', 'createdAt'],
  },
  access: {
    create: () => true,
    delete: isPayloadAdmin,
    read: isPayloadAdmin,
    update: isPayloadAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data

        if (data.emergencySymptoms !== 'none') {
          throw new Error('Urgent symptoms cannot continue through enrollment.')
        }
        if (data.medicalClearance !== true || data.privacyConsent !== true) {
          throw new Error('Medical clearance and consent are required.')
        }

        const packageID =
          typeof data.selectedPackage === 'object' ? data.selectedPackage?.id : data.selectedPackage
        if (!packageID) throw new Error('A class package is required.')

        const selectedPackage = await req.payload.findByID({
          collection: 'class-packages',
          id: packageID,
          overrideAccess: false,
          req,
        })
        if (!selectedPackage?.active) throw new Error('This package is not available.')

        data.registrationCode = randomUUID().replaceAll('-', '')
        data.packageName = selectedPackage.name
        data.amount = selectedPackage.price
        data.paymentStatus = 'pending'
        return data
      },
    ],
  },
  fields: [
    {
      name: 'registrationCode',
      type: 'text',
      unique: true,
      index: true,
      access: { create: () => false, update: () => false },
      admin: { readOnly: true },
    },
    { name: 'fullName', type: 'text', required: true },
    { name: 'mobile', type: 'text', required: true, index: true },
    { name: 'email', type: 'email' },
    { name: 'city', type: 'text', required: true },
    { name: 'selectedPackage', type: 'relationship', relationTo: 'class-packages', required: true },
    {
      name: 'packageName',
      type: 'text',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true },
    },
    {
      name: 'amount',
      type: 'number',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true },
    },
    { name: 'medicalClearance', type: 'checkbox', required: true },
    { name: 'privacyConsent', type: 'checkbox', required: true },
    {
      name: 'emergencySymptoms',
      type: 'select',
      required: true,
      options: [
        { label: 'No severe or rapidly worsening symptoms', value: 'none' },
        { label: 'Breathing difficulty', value: 'breathing' },
        { label: 'Severe swallowing difficulty', value: 'swallowing' },
        { label: 'Rapidly worsening weakness', value: 'weakness' },
      ],
    },
    {
      name: 'paymentStatus',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      options: ['pending', 'successful', 'failed', 'refunded'],
      access: {
        create: () => false,
        update: ({ req }) => req.user?.collection === 'admins',
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'gatewayOrderId',
      type: 'text',
      index: true,
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'gatewayPaymentId',
      type: 'text',
      index: true,
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'paidAt',
      type: 'date',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
  versions: false,
}
