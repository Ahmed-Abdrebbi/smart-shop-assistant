export const tools = [
  {
    name: 'search_products',
    description: "Cherche des produits dans le catalogue par nom et prix maximum optionnel. À utiliser quand le client cherche un article.",
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Mots-clés du produit recherché' },
        maxPrice: { type: 'number', description: 'Prix maximum en MAD (optionnel)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'check_stock',
    description: "Vérifie le stock disponible d'un produit, éventuellement pour une taille précise. Utilise le productId renvoyé par search_products.",
    input_schema: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: "L'id du produit (UUID)" },
        size: { type: 'string', description: 'Taille demandée (optionnel)' },
      },
      required: ['productId'],
    },
  },
  {
    name: 'get_my_orders',
    description: "Renvoie les dernières commandes du client actuellement connecté. N'accepte aucun identifiant client en argument.",
    input_schema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Nombre de commandes (défaut 5)' },
      },
    },
  },
]
