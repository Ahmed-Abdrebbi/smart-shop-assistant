import { useEffect } from 'react'
import { Stack, useRouter, useSegments } from 'expo-router'
import { useAuthStore } from '../store/authStore'

export default function RootLayout() {
  const { user, isLoading, hydrate } = useAuthStore()
  const segments = useSegments()
  const router = useRouter()

  useEffect(() => { hydrate() }, [])

  useEffect(() => {
    if (isLoading) return
    const inAuthGroup = segments[0] === '(auth)'
    if (!user && !inAuthGroup) router.replace('/(auth)/login')
    else if (user && inAuthGroup) router.replace('/(app)')
  }, [user, isLoading, segments])

  return <Stack screenOptions={{ headerShown: false }} />
}
