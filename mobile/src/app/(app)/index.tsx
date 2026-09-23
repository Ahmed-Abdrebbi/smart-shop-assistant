import { useEffect, useState } from 'react'
import { View, Text, FlatList, ActivityIndicator } from 'react-native'
import api from '../../services/api'

export default function ProductsScreen() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/products').then((res) => setProducts(res.data.items)).finally(() => setLoading(false))
  }, [])

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />

  return (
    <FlatList
      contentContainerStyle={{ padding: 16, gap: 12 }}
      data={products}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Text>Aucun produit pour le moment.</Text>}
      renderItem={({ item }) => (
        <View style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 8, padding: 12 }}>
          <Text style={{ fontWeight: '600' }}>{item.name}</Text>
          <Text>{item.price} {item.currency}</Text>
        </View>
      )}
    />
  )
}
