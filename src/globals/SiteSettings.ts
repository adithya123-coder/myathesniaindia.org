import type { GlobalConfig } from 'payload'

import { isPayloadAdmin } from '@/access/isPayloadAdmin'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: { group: 'Website' },
  access: {
    read: isPayloadAdmin,
    update: isPayloadAdmin,
  },
  fields: [
    {
      name: 'trainerName',
      type: 'text',
      admin: {
        description:
          'Add the trainer’s real name only. Qualifications should not be entered unless verified.',
      },
    },
    {
      name: 'trainerPhone',
      type: 'text',
      defaultValue: '703833841',
      admin: {
        description:
          'The supplied number appears incomplete. Add the full number with country code to enable WhatsApp.',
      },
    },
    { name: 'websiteNotice', type: 'textarea' },
  ],
}
