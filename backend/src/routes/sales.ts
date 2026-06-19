import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { paginate, serializeSale } from '../lib/serializers'
import { AuthRequest } from '../middleware/auth'
import { TAX_RATE } from './products'

const router = Router()

router.get('/', async (req, res) => {
  const search = (req.query.search as string) || ''
  const customerId = req.query.customerId ? parseInt(req.query.customerId as string) : undefined
  const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined
  const status = req.query.status as string | undefined
  const startDate = req.query.startDate as string | undefined
  const endDate = req.query.endDate as string | undefined
  const page = parseInt((req.query.page as string) || '1')
  const pageSize = parseInt((req.query.pageSize as string) || '10')

  let sales = await prisma.sale.findMany({
    include: {
      customer: true,
      user: true,
      items: { include: { product: { include: { category: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (search) {
    const s = search.toLowerCase()
    sales = sales.filter(
      (sale) =>
        sale.code.toLowerCase().includes(s) ||
        sale.customer?.name.toLowerCase().includes(s)
    )
  }
  if (customerId) sales = sales.filter((s) => s.customerId === customerId)
  if (userId) sales = sales.filter((s) => s.userId === userId)
  if (status) sales = sales.filter((s) => s.status === status)
  if (startDate) sales = sales.filter((s) => s.createdAt >= new Date(startDate))
  if (endDate) sales = sales.filter((s) => s.createdAt <= new Date(endDate))

  const result = paginate(sales.map(serializeSale), page, pageSize)
  return res.json({ success: true, data: result })
})

router.get('/:id', async (req, res) => {
  const sale = await prisma.sale.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      customer: true,
      user: true,
      items: { include: { product: { include: { category: true } } } },
    },
  })
  if (!sale) return res.status(404).json({ success: false, error: 'Venta no encontrada' })
  return res.json({ success: true, data: serializeSale(sale) })
})

router.post('/', async (req: AuthRequest, res) => {
  const { customerId, items, discount = 0, paymentMethod, userId: bodyUserId } = req.body
  const userId = bodyUserId || req.userId || 1

  if (!items?.length) {
    return res.status(400).json({ success: false, error: 'La venta debe tener al menos un item' })
  }

  const saleCount = await prisma.sale.count()
  const code = `VTA-${String(saleCount + 1).padStart(4, '0')}`

  let subtotal = 0
  const saleItemsData: {
    productId: number
    quantity: number
    unitPrice: number
    subtotal: number
  }[] = []

  for (const item of items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } })
    if (!product) continue
    const itemSubtotal = product.price * item.quantity
    subtotal += itemSubtotal
    saleItemsData.push({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: product.price,
      subtotal: itemSubtotal,
    })
  }

  const tax = (subtotal - discount) * TAX_RATE
  const total = subtotal - discount + tax

  const sale = await prisma.$transaction(async (tx) => {
    const created = await tx.sale.create({
      data: {
        code,
        customerId: customerId || null,
        userId,
        subtotal,
        tax,
        discount,
        total,
        paymentMethod: paymentMethod === 'TRANSFER' ? 'TRANSFER' : 'CASH',
        status: 'COMPLETED',
        items: { create: saleItemsData },
      },
      include: {
        customer: true,
        user: true,
        items: { include: { product: { include: { category: true } } } },
      },
    })

    for (const item of saleItemsData) {
      const product = await tx.product.findUnique({ where: { id: item.productId } })
      if (!product) continue
      const newStock = Math.max(0, product.stock - item.quantity)
      await tx.product.update({ where: { id: item.productId }, data: { stock: newStock } })
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          type: 'OUT',
          quantity: item.quantity,
          reason: 'Venta',
          userId,
        },
      })
    }

    return created
  })

  return res.status(201).json({ success: true, data: serializeSale(sale) })
})

router.post('/:id/cancel', async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id)
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: { items: true },
  })
  if (!sale) return res.status(404).json({ success: false, error: 'Venta no encontrada' })

  const updated = await prisma.$transaction(async (tx) => {
    const cancelled = await tx.sale.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        customer: true,
        user: true,
        items: { include: { product: { include: { category: true } } } },
      },
    })

    for (const item of sale.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } })
      if (!product) continue
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: product.stock + item.quantity },
      })
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          type: 'IN',
          quantity: item.quantity,
          reason: 'Venta cancelada',
          userId: req.userId || sale.userId,
        },
      })
    }

    return cancelled
  })

  return res.json({ success: true, data: serializeSale(updated) })
})

export default router
