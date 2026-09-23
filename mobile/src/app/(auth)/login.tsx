import { useState } from 'react'
import { View, TextInput, Text, Pressable, Alert } from 'react-native'
import { Link } from 'expo-router'
import { useAuthStore } from '../../store/authStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore((s) => s.login)

  async function onSubmit() {
    setLoading(true)
    try {
      await login(email, password)
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.error?.message ?? 'Connexion impossible')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 16 }}>Connexion</Text>
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address"
        value={email} onChangeText={setEmail}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }} />
      <TextInput placeholder="Mot de passe" secureTextEntry
        value={password} onChangeText={setPassword}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }} />
      <Pressable onPress={onSubmit} disabled={loading}
        style={{ backgroundColor: '#111', padding: 14, borderRadius: 8, alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>{loading ? '...' : 'Se connecter'}</Text>
      </Pressable>
      <Link href="/(auth)/register" style={{ textAlign: 'center', marginTop: 8 }}>
        Pas de compte ? Inscrivez-vous
      </Link>
    </View>
  )
}
