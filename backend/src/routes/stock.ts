import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { paginate, serializeStockMovement } from '../lib/serializers'
import { AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/', async (req, res) => {
  const productId = req.query.productId ? parseInt(req.query.productId as string) : undefined
  const type = req.query.type as string | undefined
  const page = parseInt((req.query.page as string) || '1')
  const pageSize = parseInt((req.query.pageSize as string) || '10')

  let movements = await prisma.stockMovement.findMany({
    include: { product: { include: { category: true } } },
    orderBy: { createdAt: 'desc' },
  })

  if (productId) movements = movements.filter((m) => m.productId === productId)
  if (type) movements = movements.filter((m) => m.type === type)

  const result = paginate(movements.map(serializeStockMovement), page, pageSize)
  return res.json({ success: true, data: result })
})

router.post('/', async (req: AuthRequest, res) => {
  const { productId, type, quantity, reason } = req.body
  const product = await prisma.product.findUnique({ where: { id: productId } })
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
    prisma.product.update({ where: { id: productId }, data: { stock: newStock } }),
    prisma.stockMovement.create({
      data: {
        productId,
        type,
        quantity: movementQty,
        reason,
        userId: req.userId || 1,
      },
    }),
  ])

  const created = await prisma.stockMovement.findUnique({
    where: { id: movement.id },
    include: { product: { include: { category: true } } },
  })

  return res.status(201).json({ success: true, data: serializeStockMovement(created!) })
})

export default router
