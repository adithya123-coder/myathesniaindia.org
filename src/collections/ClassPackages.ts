import type { CollectionConfig } from 'payload'

import { isPayloadAdmin } from '@/access/isPayloadAdmin'

export const ClassPackages: CollectionConfig = {
  slug: 'class-packages',
  admin: {
    group: 'Classes',
    useAsTitle: 'name',
    defaultColumns: ['name', 'price', 'duration', 'active', 'updatedAt'],
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: ({ req }) =>
      req.user?.collection === 'admins'
        ? true
        : {
            active: { equals: true },
          },
    update: isPayloadAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Describe what is included without making medical treatment or cure claims.',
      },
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 1,
      admin: { description: 'Price in Indian rupees.' },
    },
    {
      name: 'duration',
      type: 'text',
      required: true,
      admin: { description: 'For example: 30 minutes. Set the real duration.' },
    },
    {
      name: 'timing',
      type: 'text',
      admin: { description: 'Optional schedule or availability note.' },
    },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
  versions: false,
}
