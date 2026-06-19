import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { serializeCategory } from '../lib/serializers'

const router = Router()

router.get('/', async (_req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return res.json({ success: true, data: categories.map(serializeCategory) })
})

router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const category = await prisma.category.findUnique({ where: { id } })
  if (!category) return res.status(404).json({ success: false, error: 'Categoría no encontrada' })
  return res.json({ success: true, data: serializeCategory(category) })
})

router.post('/', async (req, res) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ success: false, error: 'Nombre requerido' })
  const category = await prisma.category.create({ data: { name } })
  return res.status(201).json({ success: true, data: serializeCategory(category) })
})

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const { name } = req.body
  try {
    const category = await prisma.category.update({ where: { id }, data: { name } })
    return res.json({ success: true, data: serializeCategory(category) })
  } catch {
    return res.status(404).json({ success: false, error: 'Categoría no encontrada' })
  }
})

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    await prisma.category.delete({ where: { id } })
    return res.json({ success: true })
  } catch {
    return res.status(404).json({ success: false, error: 'Categoría no encontrada' })
  }
})

export default router
