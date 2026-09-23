import { prisma } from '../config/prisma.js'

export async function executeTool(name, args, ctx) {
  switch (name) {
    case 'search_products': return searchProducts(args)
    case 'check_stock': return checkStock(args)
    case 'get_my_orders': return getMyOrders(args, ctx)
    default: return { error: `Outil inconnu: ${name}` }
  }
}

async function searchProducts({ query, maxPrice }) {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      name: { contains: query, mode: 'insensitive' },
      ...(maxPrice ? { price: { lte: maxPrice } } : {}),
    },
    take: 5,
    select: { id: true, name: true, price: true, currency: true },
  })
  return { count: products.length, products }
}

async function checkStock({ productId, size }) {
  const variants = await prisma.productVariant.findMany({
    where: { productId, ...(size ? { size } : {}) },
    select: { size: true, color: true, stockQuantity: true },
  })
  if (variants.length === 0) {
    return { found: false, message: 'Aucune variante trouvée pour ce produit ou cette taille' }
  }
  return { found: true, variants }
}

// userId vient TOUJOURS du JWT (ctx), jamais des arguments du modèle
async function getMyOrders({ limit = 5 }, ctx) {
  const orders = await prisma.order.findMany({
    where: { userId: ctx.userId },
    take: Math.min(limit, 10),
    orderBy: { createdAt: 'desc' },
    select: { id: true, status: true, totalAmount: true, createdAt: true },
  })
  return { count: orders.length, orders }
}
