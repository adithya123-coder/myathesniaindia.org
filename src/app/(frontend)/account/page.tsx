import { redirect } from 'next/navigation'

import { SignOutButton } from '@/components/SignOutButton'
import { appAuth } from '@/lib/app-auth'

export const dynamic = 'force-dynamic'

export default async function AccountPage() {
  const user = await appAuth.getUser()
  if (!user) redirect('/login')

  return (
    <main className="grid min-h-[calc(100vh-72px)] place-items-center bg-[#dce8dc] px-5 py-16">
      <div className="soft-panel w-full max-w-md !p-8 text-center">
        <p className="eyebrow">Signed in</p>
        <h1 className="mt-4 font-serif text-4xl text-[#284c3c]">
          Welcome{user.name ? `, ${user.name}` : ''}
        </h1>
        <p className="mt-3 text-sm text-[#5d6b63]">{user.email}</p>
        <SignOutButton />
      </div>
    </main>
  )
}
