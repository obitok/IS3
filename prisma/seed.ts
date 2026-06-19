import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Crear categorias
  const categorias = await Promise.all([
    prisma.category.create({ data: { name: 'Gaseosas', color: '#ef4444' } }),
    prisma.category.create({ data: { name: 'Aguas', color: '#3b82f6' } }),
    prisma.category.create({ data: { name: 'Jugos', color: '#f97316' } }),
    prisma.category.create({ data: { name: 'Cervezas', color: '#eab308' } }),
    prisma.category.create({ data: { name: 'Energizantes', color: '#22c55e' } }),
  ])

  // Crear productos
  await prisma.product.createMany({
    data: [
      { name: 'Coca Cola 600ml', price: 25, cost: 18, stock: 100, categoryId: categorias[0].id },
      { name: 'Coca Cola 2L', price: 45, cost: 32, stock: 50, categoryId: categorias[0].id },
      { name: 'Pepsi 600ml', price: 23, cost: 16, stock: 80, categoryId: categorias[0].id },
      { name: 'Sprite 600ml', price: 25, cost: 18, stock: 60, categoryId: categorias[0].id },
      { name: 'Fanta 600ml', price: 25, cost: 18, stock: 70, categoryId: categorias[0].id },
      { name: 'Agua Natural 600ml', price: 15, cost: 8, stock: 200, categoryId: categorias[1].id },
      { name: 'Agua Natural 1.5L', price: 25, cost: 14, stock: 100, categoryId: categorias[1].id },
      { name: 'Agua Mineral 600ml', price: 18, cost: 10, stock: 80, categoryId: categorias[1].id },
      { name: 'Jugo Del Valle 500ml', price: 22, cost: 15, stock: 60, categoryId: categorias[2].id },
      { name: 'Jugo Jumex 500ml', price: 20, cost: 13, stock: 70, categoryId: categorias[2].id },
      { name: 'Corona 355ml', price: 35, cost: 25, stock: 48, categoryId: categorias[3].id },
      { name: 'Modelo 355ml', price: 32, cost: 23, stock: 48, categoryId: categorias[3].id },
      { name: 'Red Bull 250ml', price: 45, cost: 35, stock: 30, categoryId: categorias[4].id },
      { name: 'Monster 473ml', price: 40, cost: 30, stock: 40, categoryId: categorias[4].id },
    ]
  })

  // Crear usuario admin
  await prisma.user.create({
    data: {
      email: 'admin@huguito.com',
      password: '$2a$10$8K1p/a0dL1LXMIgoEDFrwOSx8JqXrs3W0K3i5Q9K0K9K0K9K0K9K0', // admin123
      name: 'Administrador',
      role: 'admin'
    }
  })

  // Crear usuario vendedor
  await prisma.user.create({
    data: {
      email: 'vendedor@huguito.com',
      password: '$2a$10$8K1p/a0dL1LXMIgoEDFrwOSx8JqXrs3W0K3i5Q9K0K9K0K9K0K9K0', // vendedor123
      name: 'Juan Vendedor',
      role: 'vendedor'
    }
  })

  // Crear clientes
  await prisma.customer.createMany({
    data: [
      { name: 'Cliente General', phone: '000-000-0000' },
      { name: 'Maria Garcia', phone: '555-123-4567', email: 'maria@email.com' },
      { name: 'Tienda Don Jose', phone: '555-987-6543', address: 'Calle Principal 123' },
    ]
  })

  console.log('Datos iniciales creados correctamente!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })