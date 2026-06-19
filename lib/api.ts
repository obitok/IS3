import { apiClient, unwrap } from '@/lib/api-client'
import type {
  User,
  Product,
  Category,
  Customer,
  Sale,
  SaleItem,
  StockMovement,
  PriceHistory,
  DashboardStats,
  ProductCreate,
  ProductUpdate,
  CustomerCreate,
  CustomerUpdate,
  UserCreate,
  UserUpdate,
  SaleCreate,
  StockMovementCreate,
  PaginatedResponse,
} from '@/types'

// ==================== CATEGORY API ====================

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const res = await apiClient.get('/categories')
    return unwrap(res)
  },

  getById: async (id: number): Promise<Category | null> => {
    try {
      const res = await apiClient.get(`/categories/${id}`)
      return unwrap(res)
    } catch {
      return null
    }
  },

  create: async (name: string): Promise<Category> => {
    const res = await apiClient.post('/categories', { name })
    return unwrap(res)
  },

  update: async (id: number, name: string): Promise<Category | null> => {
    try {
      const res = await apiClient.put(`/categories/${id}`, { name })
      return unwrap(res)
    } catch {
      return null
    }
  },

  delete: async (id: number): Promise<boolean> => {
    await apiClient.delete(`/categories/${id}`)
    return true
  },
}

// ==================== PRODUCT API ====================

export const productApi = {
  getAll: async (params?: {
    search?: string
    categoryId?: number
    minPrice?: number
    maxPrice?: number
    lowStock?: boolean
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<Product>> => {
    const res = await apiClient.get('/products', { params })
    return unwrap(res)
  },

  getById: async (id: number): Promise<Product | null> => {
    try {
      const res = await apiClient.get(`/products/${id}`)
      return unwrap(res)
    } catch {
      return null
    }
  },

  create: async (data: ProductCreate): Promise<Product> => {
    const res = await apiClient.post('/products', data)
    return unwrap(res)
  },

  update: async (id: number, data: ProductUpdate): Promise<Product | null> => {
    try {
      const res = await apiClient.put(`/products/${id}`, data)
      return unwrap(res)
    } catch {
      return null
    }
  },

  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/products/${id}`)
      return true
    } catch {
      return false
    }
  },

  getLowStock: async (): Promise<Product[]> => {
    const res = await apiClient.get('/products/low-stock')
    return unwrap(res)
  },

  updateStock: async (
    id: number,
    quantity: number,
    type: 'IN' | 'OUT' | 'ADJUSTMENT',
    reason?: string
  ): Promise<Product | null> => {
    try {
      const res = await apiClient.post(`/products/${id}/stock`, { quantity, type, reason })
      return unwrap(res)
    } catch {
      return null
    }
  },
}

// ==================== CUSTOMER API ====================

export const customerApi = {
  getAll: async (params?: {
    search?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<Customer>> => {
    const res = await apiClient.get('/customers', { params })
    return unwrap(res)
  },

  getById: async (id: number): Promise<Customer | null> => {
    try {
      const res = await apiClient.get(`/customers/${id}`)
      return unwrap(res)
    } catch {
      return null
    }
  },

  create: async (data: CustomerCreate): Promise<Customer> => {
    const res = await apiClient.post('/customers', data)
    return unwrap(res)
  },

  update: async (id: number, data: CustomerUpdate): Promise<Customer | null> => {
    try {
      const res = await apiClient.put(`/customers/${id}`, data)
      return unwrap(res)
    } catch {
      return null
    }
  },

  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/customers/${id}`)
      return true
    } catch {
      return false
    }
  },
}

// ==================== USER API ====================

export const userApi = {
  getAll: async (params?: {
    search?: string
    role?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<User>> => {
    const res = await apiClient.get('/users', { params })
    return unwrap(res)
  },

  getById: async (id: number): Promise<User | null> => {
    try {
      const res = await apiClient.get(`/users/${id}`)
      return unwrap(res)
    } catch {
      return null
    }
  },

  create: async (data: UserCreate): Promise<User> => {
    const res = await apiClient.post('/users', data)
    return unwrap(res)
  },

  update: async (id: number, data: UserUpdate): Promise<User | null> => {
    try {
      const res = await apiClient.put(`/users/${id}`, data)
      return unwrap(res)
    } catch {
      return null
    }
  },

  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/users/${id}`)
      return true
    } catch {
      return false
    }
  },
}

// ==================== AUTH API ====================

export const authApi = {
  login: async (email: string, password: string): Promise<{ user: User; token: string } | null> => {
    try {
      const res = await apiClient.post('/auth/login', { email, password })
      return unwrap(res)
    } catch {
      return null
    }
  },

  register: async (data: UserCreate): Promise<{ user: User; token: string }> => {
    const res = await apiClient.post('/auth/register', data)
    return unwrap(res)
  },

  validateToken: async (token: string): Promise<User | null> => {
    try {
      const res = await apiClient.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      return unwrap(res)
    } catch {
      return null
    }
  },
}

// ==================== SALE API ====================

export const saleApi = {
  getAll: async (params?: {
    search?: string
    customerId?: number
    userId?: number
    startDate?: string
    endDate?: string
    status?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<Sale>> => {
    const res = await apiClient.get('/sales', { params })
    return unwrap(res)
  },

  getById: async (id: number): Promise<Sale | null> => {
    try {
      const res = await apiClient.get(`/sales/${id}`)
      return unwrap(res)
    } catch {
      return null
    }
  },

  create: async (data: SaleCreate, userId: number): Promise<Sale> => {
    const res = await apiClient.post('/sales', { ...data, userId })
    return unwrap(res)
  },

  cancel: async (id: number): Promise<Sale | null> => {
    try {
      const res = await apiClient.post(`/sales/${id}/cancel`)
      return unwrap(res)
    } catch {
      return null
    }
  },
}

// ==================== STOCK MOVEMENT API ====================

export const stockMovementApi = {
  getAll: async (params?: {
    productId?: number
    type?: string
    page?: number
    pageSize?: number
  }): Promise<PaginatedResponse<StockMovement>> => {
    const res = await apiClient.get('/stock-movements', { params })
    return unwrap(res)
  },

  create: async (data: StockMovementCreate, _userId: number): Promise<StockMovement> => {
    const res = await apiClient.post('/stock-movements', data)
    return unwrap(res)
  },
}

// ==================== PRICE HISTORY API ====================

export const priceHistoryApi = {
  getByProduct: async (productId: number): Promise<PriceHistory[]> => {
    const res = await apiClient.get(`/price-history/product/${productId}`)
    return unwrap(res)
  },

  getAll: async (): Promise<PriceHistory[]> => {
    const res = await apiClient.get('/price-history')
    return unwrap(res)
  },
}

// ==================== DASHBOARD API ====================

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const res = await apiClient.get('/dashboard/stats')
    return unwrap(res)
  },
}

export const stockApi = {
  getMovements: async () => {
    const result = await stockMovementApi.getAll({ pageSize: 100 })
    return result.data
  },
  ...stockMovementApi,
}
