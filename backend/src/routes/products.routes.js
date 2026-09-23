import { Router } from 'express'
import { prisma } from '../config/prisma.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1
    const limit = Math.min(Number(req.query.limit) || 20, 50)
    const where = {
      isActive: true,
      ...(req.query.category ? { category: { slug: req.query.category } } : {}),
      ...(req.query.q ? { name: { contains: req.query.q, mode: 'insensitive' } } : {}),
    }
    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true, variants: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])
    res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) })
  } catch (err) { next(err) }
})

router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true, variants: true },
    })
    if (!product) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Produit introuvable' } })
    }
    res.json(product)
  } catch (err) { next(err) }
})

export default router
