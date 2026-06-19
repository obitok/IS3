import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'
import { serializeUser } from '../lib/serializers'
import { signToken, authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId! } })
  if (!user) return res.status(404).json({ success: false, error: 'Usuario no encontrado' })
  return res.json({ success: true, data: serializeUser(user) })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email y contraseña requeridos' })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, error: 'Credenciales inválidas' })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json({ success: false, error: 'Credenciales inválidas' })
  }

  const token = signToken(user.id)
  return res.json({
    success: true,
    data: { user: serializeUser(user), token },
  })
})

router.post('/register', async (req, res) => {
  const { email, password, name, role } = req.body
  if (!email || !password || !name || !role) {
    return res.status(400).json({ success: false, error: 'Datos incompletos' })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return res.status(409).json({ success: false, error: 'El email ya está registrado' })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { email, password: hashed, name, role },
  })

  const token = signToken(user.id)
  return res.status(201).json({
    success: true,
    data: { user: serializeUser(user), token },
  })
})

export default router
