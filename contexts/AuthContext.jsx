'use client'

import { createContext, useCallback, useContext, useMemo } from 'react'
import useSWR from 'swr'
import api, { getErrorMessage, getPayload } from '@/lib/api'
import { authClient } from '@/lib/auth-client'
import { uploadImage } from '@/lib/image-upload'

const AuthContext = createContext(null)

const fetcher = async ([url, email]) => {
  try {
    const response = await api.get(url)
    const payload = getPayload(response)
    return payload?.user ?? payload ?? null
  } catch (error) {
    if (error?.response?.status === 401 && email) {
      await api.post('/jwt', { email })
      const retryResponse = await api.get(url)
      const payload = getPayload(retryResponse)
      return payload?.user ?? payload ?? null
    }
    throw error
  }
}

export function AuthProvider({ children }) {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const sessionEmail = session?.user?.email || null

  const { data: backendUser, error, isLoading, mutate } = useSWR(
    !sessionPending && sessionEmail ? ['/users/me', sessionEmail] : null,
    fetcher,
    { shouldRetryOnError: false }
  )

  const refresh = useCallback(() => mutate(), [mutate])

  const loginWithEmail = useCallback(async (email, password) => {
    const { data, error: authError } = await authClient.signIn.email({
      email,
      password,
    })
    if (authError) {
      throw new Error(authError.message || 'Could not sign in. Please check your credentials.')
    }
    await api.post('/jwt', { email })
    await mutate()
    return data
  }, [mutate])

  const registerWithEmail = useCallback(async ({ name, email, password, role, imageFile }) => {
    const image = imageFile ? await uploadImage(imageFile) : undefined
    const safeRole = role === 'trainer' ? 'trainer' : 'user'
    const { data, error: authError } = await authClient.signUp.email({
      name,
      email,
      password,
      role: safeRole,
      ...(image ? { image } : {}),
    })
    if (authError) {
      throw new Error(authError.message || 'Could not create your account.')
    }
    await api.post('/jwt', { email })
    await mutate()
    return data
  }, [mutate])

  const loginWithGoogle = useCallback(async () => {
    const { error: authError } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: '/dashboard',
    })
    if (authError) {
      throw new Error(authError.message || 'Could not sign in with Google.')
    }
  }, [])

  const logout = useCallback(async () => {
    await authClient.signOut()
    await api.post('/logout').catch(() => {})
    await mutate(null, { revalidate: false })
  }, [mutate])

  const accessError = error?.response?.status === 403 ? getErrorMessage(error) : null

  const user = useMemo(() => {
    if (!session?.user || error || !backendUser) return null
    return {
      ...backendUser,
      name: backendUser.name || session.user.name || backendUser.email,
      displayName: backendUser.displayName || session.user.name,
      email: backendUser.email || session.user.email,
      image: backendUser.image || backendUser.profileImage || session.user.image,
      profileImage: backendUser.profileImage || backendUser.image || session.user.image,
    }
  }, [session, backendUser, error])

  const loading = sessionPending || (Boolean(sessionEmail) && isLoading)

  const value = useMemo(() => ({
    user,
    session,
    loading,
    role: user?.role || 'user',
    accessError,
    refresh,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
  }), [
    user,
    session,
    loading,
    accessError,
    refresh,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
