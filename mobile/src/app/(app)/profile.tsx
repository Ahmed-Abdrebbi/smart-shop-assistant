import { View, Text, Pressable } from 'react-native'
import { useAuthStore } from '../../store/authStore'

export default function ProfileScreen() {
  const { user, logout } = useAuthStore()
  return (
    <View style={{ flex: 1, padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 18 }}>{user?.email}</Text>
      <Pressable onPress={logout}
        style={{ backgroundColor: '#c0392b', padding: 14, borderRadius: 8, alignItems: 'center' }}>
        <Text style={{ color: '#fff' }}>Se déconnecter</Text>
      </Pressable>
    </View>
  )
}
