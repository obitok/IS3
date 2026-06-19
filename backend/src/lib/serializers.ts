import type { Category, Customer, Product, Sale, SaleItem, StockMovement, User } from '@prisma/client'

export const toISO = (date: Date) => date.toISOString()

export function serializeUser(user: User) {
  const { password, ...rest } = user
  return {
    ...rest,
    createdAt: toISO(rest.createdAt),
    updatedAt: toISO(rest.updatedAt),
  }
}

export function serializeCategory(category: Category) {
  return {
    ...category,
    createdAt: toISO(category.createdAt),
  }
}

export function serializeProduct(
  product: Product & { category?: Category | null }
) {
  return {
    ...product,
    category: product.category ? serializeCategory(product.category) : undefined,
    createdAt: toISO(product.createdAt),
    updatedAt: toISO(product.updatedAt),
  }
}

export function serializeCustomer(customer: Customer) {
  return {
    ...customer,
    createdAt: toISO(customer.createdAt),
    updatedAt: toISO(customer.updatedAt),
  }
}

export function serializeSaleItem(
  item: SaleItem & { product?: (Product & { category?: Category | null }) | null }
) {
  return {
    ...item,
    product: item.product ? serializeProduct(item.product) : undefined,
  }
}

export function serializeSale(
  sale: Sale & {
    customer?: Customer | null
    user?: User | null
    items?: (SaleItem & { product?: (Product & { category?: Category | null }) | null })[]
  }
) {
  return {
    ...sale,
    paymentMethod: sale.paymentMethod === 'TRANSFER' ? 'TRANSFER' : 'CASH',
    customer: sale.customer ? serializeCustomer(sale.customer) : undefined,
    user: sale.user ? serializeUser(sale.user) : undefined,
    items: sale.items?.map(serializeSaleItem) ?? [],
    createdAt: toISO(sale.createdAt),
  }
}

export function serializeStockMovement(
  movement: StockMovement & { product?: (Product & { category?: Category | null }) | null }
) {
  return {
    ...movement,
    product: movement.product ? serializeProduct(movement.product) : undefined,
    createdAt: toISO(movement.createdAt),
  }
}

export function paginate<T>(items: T[], page = 1, pageSize = 10) {
  const total = items.length
  const totalPages = Math.ceil(total / pageSize) || 1
  const start = (page - 1) * pageSize
  return {
    data: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  }
}
