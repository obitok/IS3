import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  await prisma.auditLog.deleteMany()
  await prisma.priceHistory.deleteMany()
  await prisma.stockMovement.deleteMany()
  await prisma.saleItem.deleteMany()
  await prisma.sale.deleteMany()
  await prisma.product.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  const passwordHash = await bcrypt.hash('admin123', 10)

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@huguito.com',
        password: passwordHash,
        name: 'Administrador',
        role: 'ADMIN',
      },
    }),
    prisma.user.create({
      data: {
        email: 'vendedor@huguito.com',
        password: passwordHash,
        name: 'Juan Vendedor',
        role: 'VENDEDOR',
      },
    }),
    prisma.user.create({
      data: {
        email: 'cliente@huguito.com',
        password: passwordHash,
        name: 'Maria Cliente',
        role: 'CLIENTE',
      },
    }),
  ])

  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Cervezas' } }),
    prisma.category.create({ data: { name: 'Vinos' } }),
    prisma.category.create({ data: { name: 'Licores' } }),
    prisma.category.create({ data: { name: 'Gaseosas' } }),
    prisma.category.create({ data: { name: 'Aguas' } }),
    prisma.category.create({ data: { name: 'Jugos' } }),
    prisma.category.create({ data: { name: 'Energizantes' } }),
    prisma.category.create({ data: { name: 'Whisky' } }),
    prisma.category.create({ data: { name: 'Ron' } }),
    prisma.category.create({ data: { name: 'Vodka' } }),
  ])

  const productsData = [
    { sku: 'CERV001', name: 'Cerveza Pilsen Lata 473ml', description: 'Cerveza rubia tradicional', brand: 'Pilsen', categoryId: categories[0].id, price: 4.5, cost: 3.2, stock: 150, minStock: 20 },
    { sku: 'CERV002', name: 'Cerveza Cusqueña Botella 620ml', description: 'Cerveza premium peruana', brand: 'Cusqueña', categoryId: categories[0].id, price: 7, cost: 5, stock: 80, minStock: 15 },
    { sku: 'CERV003', name: 'Cerveza Corona Extra 355ml', description: 'Cerveza mexicana', brand: 'Corona', categoryId: categories[0].id, price: 6.5, cost: 4.5, stock: 60, minStock: 15 },
    { sku: 'VINO001', name: 'Vino Tinto Tacama Gran Tinto', description: 'Vino tinto peruano', brand: 'Tacama', categoryId: categories[1].id, price: 35, cost: 25, stock: 25, minStock: 5 },
    { sku: 'VINO002', name: 'Vino Blanco Tabernero', description: 'Vino blanco semiseco', brand: 'Tabernero', categoryId: categories[1].id, price: 28, cost: 20, stock: 30, minStock: 5 },
    { sku: 'LICO001', name: 'Pisco Quebranta 750ml', description: 'Pisco puro peruano', brand: 'Barsol', categoryId: categories[2].id, price: 45, cost: 32, stock: 40, minStock: 8 },
    { sku: 'GASE001', name: 'Coca Cola 500ml', description: 'Gaseosa cola', brand: 'Coca Cola', categoryId: categories[3].id, price: 3.5, cost: 2.5, stock: 200, minStock: 50 },
    { sku: 'GASE002', name: 'Inca Kola 500ml', description: 'Gaseosa dorada', brand: 'Inca Kola', categoryId: categories[3].id, price: 3.5, cost: 2.5, stock: 180, minStock: 50 },
    { sku: 'AGUA001', name: 'Agua San Mateo 600ml', description: 'Agua mineral sin gas', brand: 'San Mateo', categoryId: categories[4].id, price: 2, cost: 1.2, stock: 250, minStock: 60 },
    { sku: 'ENER001', name: 'Red Bull 250ml', description: 'Bebida energizante', brand: 'Red Bull', categoryId: categories[6].id, price: 8, cost: 5.5, stock: 5, minStock: 20 },
    { sku: 'WHIS001', name: 'Johnnie Walker Red Label 750ml', description: 'Whisky escoces', brand: 'Johnnie Walker', categoryId: categories[7].id, price: 85, cost: 65, stock: 15, minStock: 5 },
    { sku: 'RON001', name: 'Ron Cartavio 5 Anos 750ml', description: 'Ron peruano añejo', brand: 'Cartavio', categoryId: categories[8].id, price: 55, cost: 40, stock: 20, minStock: 5 },
    { sku: 'VODK001', name: 'Vodka Absolut 750ml', description: 'Vodka sueco', brand: 'Absolut', categoryId: categories[9].id, price: 75, cost: 55, stock: 12, minStock: 5 },
    { sku: 'JUGO001', name: 'Jugo Gloria Durazno 1L', description: 'Jugo de durazno', brand: 'Gloria', categoryId: categories[5].id, price: 5.5, cost: 4, stock: 8, minStock: 30 },
    { sku: 'CERV004', name: 'Cerveza Cristal Six Pack', description: 'Pack de 6 cervezas', brand: 'Cristal', categoryId: categories[0].id, price: 24, cost: 18, stock: 45, minStock: 10 },
  ]

  await prisma.product.createMany({ data: productsData })

  const customers = await Promise.all([
    prisma.customer.create({ data: { dni: '12345678', name: 'Carlos Rodriguez', email: 'carlos@email.com', phone: '999111222', address: 'Av. Principal 123' } }),
    prisma.customer.create({ data: { dni: '23456789', name: 'Ana Martinez', email: 'ana@email.com', phone: '999333444', address: 'Jr. Las Flores 456' } }),
    prisma.customer.create({ data: { dni: '34567890', name: 'Luis Gomez', email: 'luis@email.com', phone: '999555666', address: 'Calle Los Pinos 789' } }),
    prisma.customer.create({ data: { dni: '45678901', name: 'Sofia Perez', email: 'sofia@email.com', phone: '999777888', address: 'Av. Central 321' } }),
  ])

  await prisma.sale.createMany({
    data: [
      { code: 'VTA-0001', customerId: customers[0].id, userId: users[1].id, subtotal: 25, tax: 2.5, discount: 0, total: 27.5, paymentMethod: 'CASH', status: 'COMPLETED', createdAt: new Date('2024-01-15T10:30:00Z') },
      { code: 'VTA-0002', customerId: customers[1].id, userId: users[1].id, subtotal: 85, tax: 8, discount: 5, total: 88, paymentMethod: 'TRANSFER', status: 'COMPLETED', createdAt: new Date('2024-01-15T14:45:00Z') },
      { code: 'VTA-0003', userId: users[1].id, subtotal: 12, tax: 1.2, discount: 0, total: 13.2, paymentMethod: 'CASH', status: 'COMPLETED', createdAt: new Date('2024-01-16T09:15:00Z') },
    ],
  })

  console.log('Base de datos inicializada correctamente')
  console.log('Usuarios: admin@huguito.com / admin123 (y vendedor, cliente con la misma contraseña)')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
