import { createAuthClient } from 'better-auth/react'

const configuredBaseURL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL
const isBrowser = typeof window !== 'undefined'
const isLocalhostUrl = configuredBaseURL?.includes('localhost')
const baseURL =
  isBrowser && isLocalhostUrl && window.location.hostname !== 'localhost'
    ? window.location.origin
    : configuredBaseURL

export const authClient = createAuthClient({
  ...(baseURL ? { baseURL } : {}),
})
