import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { paginate, serializeCustomer } from '../lib/serializers'

const router = Router()

router.get('/', async (req, res) => {
  const search = (req.query.search as string) || ''
  const page = parseInt((req.query.page as string) || '1')
  const pageSize = parseInt((req.query.pageSize as string) || '10')

  let customers = await prisma.customer.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  })

  if (search) {
    const s = search.toLowerCase()
    customers = customers.filter(
      (c) =>
        c.name.toLowerCase().includes(s) ||
        c.dni.includes(search) ||
        c.email?.toLowerCase().includes(s)
    )
  }

  const result = paginate(customers.map(serializeCustomer), page, pageSize)
  return res.json({ success: true, data: result })
})

router.get('/:id', async (req, res) => {
  const customer = await prisma.customer.findUnique({
    where: { id: parseInt(req.params.id) },
  })
  if (!customer) return res.status(404).json({ success: false, error: 'Cliente no encontrado' })
  return res.json({ success: true, data: serializeCustomer(customer) })
})

router.post('/', async (req, res) => {
  const customer = await prisma.customer.create({ data: req.body })
  return res.status(201).json({ success: true, data: serializeCustomer(customer) })
})

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    const customer = await prisma.customer.update({ where: { id }, data: req.body })
    return res.json({ success: true, data: serializeCustomer(customer) })
  } catch {
    return res.status(404).json({ success: false, error: 'Cliente no encontrado' })
  }
})

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    await prisma.customer.update({ where: { id }, data: { isActive: false } })
    return res.json({ success: true })
  } catch {
    return res.status(404).json({ success: false, error: 'Cliente no encontrado' })
  }
})

export default router
