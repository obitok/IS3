// ==================== TYPES ====================

export type Role = 'ADMIN' | 'VENDEDOR' | 'CLIENTE'

export type PaymentMethod = 'CASH' | 'TRANSFER'

export type SaleStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED'

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT'

// User
export interface User {
  id: number
  email: string
  password?: string
  name: string
  role: Role
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface UserCreate {
  email: string
  password: string
  name: string
  role: Role
}

export interface UserUpdate {
  email?: string
  password?: string
  name?: string
  role?: Role
  isActive?: boolean
}

// Category
export interface Category {
  id: number
  name: string
  createdAt: string
}

// Product
export interface Product {
  id: number
  sku: string
  name: string
  description?: string
  brand?: string
  categoryId: number
  category?: Category
  price: number
  cost?: number
  stock: number
  minStock: number
  imageUrl?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductCreate {
  sku: string
  name: string
  description?: string
  brand?: string
  categoryId: number
  price: number
  cost?: number
  stock: number
  minStock: number
  imageUrl?: string
}

export interface ProductUpdate {
  sku?: string
  name?: string
  description?: string
  brand?: string
  categoryId?: number
  price?: number
  cost?: number
  stock?: number
  minStock?: number
  imageUrl?: string
  isActive?: boolean
}

// Price History
export interface PriceHistory {
  id: number
  productId: number
  product?: Product
  oldPrice: number
  newPrice: number
  changedAt: string
  changedBy: number
}

// Customer
export interface Customer {
  id: number
  dni: string
  name: string
  email?: string
  phone?: string
  address?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CustomerCreate {
  dni: string
  name: string
  email?: string
  phone?: string
  address?: string
}

export interface CustomerUpdate {
  dni?: string
  name?: string
  email?: string
  phone?: string
  address?: string
  isActive?: boolean
}

// Sale Item
export interface SaleItem {
  id: number
  saleId: number
  productId: number
  product?: Product
  quantity: number
  unitPrice: number
  subtotal: number
}

// Sale
export interface Sale {
  id: number
  code: string
  customerId?: number
  customer?: Customer
  userId: number
  user?: User
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
  status: SaleStatus
  createdAt: string
  items: SaleItem[]
}

export interface SaleCreate {
  customerId?: number
  items: {
    productId: number
    quantity: number
  }[]
  discount?: number
  paymentMethod: PaymentMethod
}

// Stock Movement
export interface StockMovement {
  id: number
  productId: number
  product?: Product
  type: MovementType
  quantity: number
  reason?: string
  createdAt: string
  userId: number
}

export interface StockMovementCreate {
  productId: number
  type: MovementType
  quantity: number
  reason?: string
}

// Audit Log
export interface AuditLog {
  id: number
  userId: number
  user?: User
  action: string
  entity: string
  entityId: number
  oldData?: Record<string, unknown>
  newData?: Record<string, unknown>
  createdAt: string
}

// Auth
export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

// Dashboard Stats
export interface DashboardStats {
  totalSales: number
  totalRevenue: number
  totalProducts: number
  totalCustomers: number
  lowStockProducts: number
  todaySales: number
  todayRevenue: number
  topProducts: {
    product: Product
    totalSold: number
    revenue: number
  }[]
  salesByDay: {
    date: string
    sales: number
    revenue: number
  }[]
  salesByPaymentMethod: {
    method: PaymentMethod
    count: number
    total: number
  }[]
}

// Cart (for POS)
export interface CartItem {
  product: Product
  quantity: number
  unitPrice: number
  subtotal: number
}

// Notifications
export interface Notification {
  id: number
  type: 'LOW_STOCK' | 'SALE' | 'SYSTEM'
  title: string
  message: string
  read: boolean
  createdAt: string
}

// API Response
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
