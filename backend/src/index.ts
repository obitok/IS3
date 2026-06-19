import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth'
import categoryRoutes from './routes/categories'
import productRoutes from './routes/products'
import customerRoutes from './routes/customers'
import userRoutes from './routes/users'
import saleRoutes from './routes/sales'
import stockRoutes from './routes/stock'
import priceHistoryRoutes from './routes/priceHistory'
import dashboardRoutes from './routes/dashboard'
import { authMiddleware } from './middleware/auth'

const app = express()
const PORT = process.env.PORT || 3001

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'HUGUITO BEBIDAS API funcionando' })
})

// Rutas públicas
app.use('/api/auth', authRoutes)

// Rutas protegidas
app.use('/api/categories', authMiddleware, categoryRoutes)
app.use('/api/products', authMiddleware, productRoutes)
app.use('/api/customers', authMiddleware, customerRoutes)
app.use('/api/users', authMiddleware, userRoutes)
app.use('/api/sales', authMiddleware, saleRoutes)
app.use('/api/stock-movements', authMiddleware, stockRoutes)
app.use('/api/price-history', authMiddleware, priceHistoryRoutes)
app.use('/api/dashboard', authMiddleware, dashboardRoutes)

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Ruta no encontrada' })
})

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`)
})
