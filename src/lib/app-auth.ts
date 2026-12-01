import 'server-only'

import { cookies } from 'next/headers'
import { getPayload, JWTAuthentication } from 'payload'

import config from '@payload-config'

export const APP_SESSION_COOKIE = 'app-session'

// App-user sessions use their own cookie so they never mix with CMS admin sessions.
export function createAppAuth(collection: 'users') {
  return {
    async getUser() {
      const token = (await cookies()).get(APP_SESSION_COOKIE)?.value
      if (!token) return null

      // The platform only registers its admin SSO strategy, so participant tokens are
      // verified here with Payload's own JWT check, using a header that holds only this token.
      const payload = await getPayload({ config })
      const { user } = await JWTAuthentication({
        headers: new Headers({ Authorization: `JWT ${token}`, DisableAutologin: 'true' }),
        payload,
      })
      if (!user || user.collection !== collection) return null
      return user as typeof user & { name?: string | null; email: string }
    },

    async setSession(token: string, exp?: number) {
      const maxAge = exp ? Math.max(exp - Math.floor(Date.now() / 1000), 60) : 60 * 60 * 2
      ;(await cookies()).set(APP_SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge,
      })
    },

    async clearSession() {
      ;(await cookies()).delete(APP_SESSION_COOKIE)
    },
  }
}

export const appAuth = createAppAuth('users')
