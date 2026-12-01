import type { CollectionConfig } from 'payload'

import { isPayloadAdmin } from '@/access/isPayloadAdmin'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'Participants',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'city', 'lastLoginAt'],
  },
  auth: {
    useSessions: false,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    create: () => false,
    delete: isPayloadAdmin,
    read: ({ req }) => {
      if (req.user?.collection === 'admins') return true
      if (req.user?.collection === 'users') return { id: { equals: req.user.id } }
      return false
    },
    update: ({ req }) => {
      if (req.user?.collection === 'admins') return true
      if (req.user?.collection === 'users') return { id: { equals: req.user.id } }
      return false
    },
  },
  fields: [
    { name: 'name', type: 'text' },
    { name: 'mobile', type: 'text' },
    { name: 'city', type: 'text' },
    {
      name: 'lastLoginAt',
      type: 'date',
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
  versions: false,
}
