import { getPayload } from 'payload'

import config from '@payload-config'

export async function GET() {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'class-packages',
    where: { active: { equals: true } },
    sort: 'price',
    limit: 50,
    overrideAccess: false,
  })

  return Response.json({
    packages: result.docs.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      duration: item.duration,
      timing: item.timing,
    })),
  })
}
