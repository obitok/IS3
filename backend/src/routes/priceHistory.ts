import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { serializeProduct, toISO } from '../lib/serializers'

const router = Router()

router.get('/', async (_req, res) => {
  const history = await prisma.priceHistory.findMany({
    include: { product: { include: { category: true } } },
    orderBy: { changedAt: 'desc' },
  })

  const data = history.map((h) => ({
    id: h.id,
    productId: h.productId,
    product: h.product ? serializeProduct(h.product) : undefined,
    oldPrice: h.oldPrice,
    newPrice: h.newPrice,
    changedAt: toISO(h.changedAt),
    changedBy: h.changedBy,
  }))

  return res.json({ success: true, data })
})

router.get('/product/:productId', async (req, res) => {
  const productId = parseInt(req.params.productId)
  const history = await prisma.priceHistory.findMany({
    where: { productId },
    orderBy: { changedAt: 'desc' },
  })

  const data = history.map((h) => ({
    id: h.id,
    productId: h.productId,
    oldPrice: h.oldPrice,
    newPrice: h.newPrice,
    changedAt: toISO(h.changedAt),
    changedBy: h.changedBy,
  }))

  return res.json({ success: true, data })
})

export default router
