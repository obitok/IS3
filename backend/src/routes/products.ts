import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { paginate, serializeProduct } from '../lib/serializers'
import { AuthRequest } from '../middleware/auth'

const router = Router()
const TAX_RATE = 0.1

router.get('/low-stock', async (_req, res) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true },
  })
  const lowStock = products
    .filter((p) => p.stock <= p.minStock)
    .map(serializeProduct)
  return res.json({ success: true, data: lowStock })
})

router.get('/', async (req, res) => {
  const search = (req.query.search as string) || ''
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined
  const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined
  const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined
  const lowStock = req.query.lowStock === 'true'
  const page = parseInt((req.query.page as string) || '1')
  const pageSize = parseInt((req.query.pageSize as string) || '10')

  let products = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: { name: 'asc' },
  })

  if (search) {
    const s = search.toLowerCase()
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.sku.toLowerCase().includes(s) ||
        p.brand?.toLowerCase().includes(s)
    )
  }
  if (categoryId) products = products.filter((p) => p.categoryId === categoryId)
  if (minPrice !== undefined) products = products.filter((p) => p.price >= minPrice)
  if (maxPrice !== undefined) products = products.filter((p) => p.price <= maxPrice)
  if (lowStock) products = products.filter((p) => p.stock <= p.minStock)

  const result = paginate(products.map(serializeProduct), page, pageSize)
  return res.json({ success: true, data: result })
})

router.get('/:id', async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { category: true },
  })
  if (!product) return res.status(404).json({ success: false, error: 'Producto no encontrado' })
  return res.json({ success: true, data: serializeProduct(product) })
})

router.post('/', async (req, res) => {
  const product = await prisma.product.create({
    data: req.body,
    include: { category: true },
  })
  return res.status(201).json({ success: true, data: serializeProduct(product) })
})

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing) return res.status(404).json({ success: false, error: 'Producto no encontrado' })

  if (req.body.price !== undefined && req.body.price !== existing.price) {
    await prisma.priceHistory.create({
      data: {
        productId: id,
        oldPrice: existing.price,
        newPrice: req.body.price,
        changedBy: 1,
      },
    })
  }

  const product = await prisma.product.update({
    where: { id },
    data: req.body,
    include: { category: true },
  })
  return res.json({ success: true, data: serializeProduct(product) })
})

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
      include: { category: true },
    })
    return res.json({ success: true, data: serializeProduct(product) })
  } catch {
    return res.status(404).json({ success: false, error: 'Producto no encontrado' })
  }
})

router.post('/:id/stock', async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id)
  const { quantity, type, reason } = req.body as {
    quantity: number
    type: 'IN' | 'OUT' | 'ADJUSTMENT'
    reason?: string
  }

  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) return res.status(404).json({ success: false, error: 'Producto no encontrado' })

  const oldStock = product.stock
  let newStock = oldStock
  let movementQty = quantity

  if (type === 'IN') newStock = oldStock + quantity
  else if (type === 'OUT') newStock = Math.max(0, oldStock - quantity)
  else {
    newStock = quantity
    movementQty = newStock - oldStock
  }

  const [, movement] = await prisma.$transaction([
    prisma.product.update({
      where: { id },
      data: { stock: newStock },
      include: { category: true },
    }),
    prisma.stockMovement.create({
      data: {
        productId: id,
        type,
        quantity: movementQty,
        reason,
        userId: req.userId || 1,
      },
    }),
  ])

  const updated = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  })

  return res.json({ success: true, data: serializeProduct(updated!) })
})

export { TAX_RATE }
export default router
