import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'
import { paginate, serializeUser } from '../lib/serializers'

const router = Router()

router.get('/', async (req, res) => {
  const search = (req.query.search as string) || ''
  const role = req.query.role as string | undefined
  const page = parseInt((req.query.page as string) || '1')
  const pageSize = parseInt((req.query.pageSize as string) || '10')

  let users = await prisma.user.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } })

  if (search) {
    const s = search.toLowerCase()
    users = users.filter(
      (u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s)
    )
  }
  if (role) users = users.filter((u) => u.role === role)

  const result = paginate(users.map(serializeUser), page, pageSize)
  return res.json({ success: true, data: result })
})

router.get('/:id', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: parseInt(req.params.id) } })
  if (!user) return res.status(404).json({ success: false, error: 'Usuario no encontrado' })
  return res.json({ success: true, data: serializeUser(user) })
})

router.post('/', async (req, res) => {
  const { email, password, name, role } = req.body
  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { email, password: hashed, name, role },
  })
  return res.status(201).json({ success: true, data: serializeUser(user) })
})

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const { email, password, name, role, isActive } = req.body
  const data: Record<string, unknown> = {}
  if (email !== undefined) data.email = email
  if (name !== undefined) data.name = name
  if (role !== undefined) data.role = role
  if (isActive !== undefined) data.isActive = isActive
  if (password) data.password = await bcrypt.hash(password, 10)

  try {
    const user = await prisma.user.update({ where: { id }, data })
    return res.json({ success: true, data: serializeUser(user) })
  } catch {
    return res.status(404).json({ success: false, error: 'Usuario no encontrado' })
  }
})

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    await prisma.user.update({ where: { id }, data: { isActive: false } })
    return res.json({ success: true })
  } catch {
    return res.status(404).json({ success: false, error: 'Usuario no encontrado' })
  }
})

export default router
