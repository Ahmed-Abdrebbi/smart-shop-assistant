import { useState } from 'react'
import { View, TextInput, Text, Pressable, Alert } from 'react-native'
import { Link } from 'expo-router'
import { useAuthStore } from '../../store/authStore'

export default function Register() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const register = useAuthStore((s) => s.register)

  async function onSubmit() {
    setLoading(true)
    try {
      await register(email, password, fullName)
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.error?.message ?? 'Inscription impossible')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 16 }}>Créer un compte</Text>
      <TextInput placeholder="Nom complet" value={fullName} onChangeText={setFullName}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }} />
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address"
        value={email} onChangeText={setEmail}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }} />
      <TextInput placeholder="Mot de passe (8 caractères min.)" secureTextEntry
        value={password} onChangeText={setPassword}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }} />
      <Pressable onPress={onSubmit} disabled={loading}
        style={{ backgroundColor: '#111', padding: 14, borderRadius: 8, alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>{loading ? '...' : "S'inscrire"}</Text>
      </Pressable>
      <Link href="/(auth)/login" style={{ textAlign: 'center', marginTop: 8 }}>
        Déjà un compte ? Connectez-vous
      </Link>
    </View>
  )
}
