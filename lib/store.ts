import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, CartItem, Product, Notification } from '@/types'
import { TAX_RATE } from '@/lib/config'

// ==================== AUTH STORE ====================
interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'huguito-auth',
    }
  )
)

// ==================== CART STORE (POS) ====================
interface CartState {
  items: CartItem[]
  customerId: number | null
  discount: number
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  setCustomer: (customerId: number | null) => void
  setDiscount: (discount: number) => void
  clearCart: () => void
  getSubtotal: () => number
  getTax: () => number
  getTotal: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerId: null,
  discount: 0,
  
  addItem: (product, quantity = 1) => {
    const items = get().items
    const existingItem = items.find((item) => item.product.id === product.id)
    
    if (existingItem) {
      set({
        items: items.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * item.unitPrice,
              }
            : item
        ),
      })
    } else {
      set({
        items: [
          ...items,
          {
            product,
            quantity,
            unitPrice: product.price,
            subtotal: quantity * product.price,
          },
        ],
      })
    }
  },
  
  removeItem: (productId) => {
    set({ items: get().items.filter((item) => item.product.id !== productId) })
  },
  
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }
    set({
      items: get().items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity, subtotal: quantity * item.unitPrice }
          : item
      ),
    })
  },
  
  setCustomer: (customerId) => set({ customerId }),
  
  setDiscount: (discount) => set({ discount }),
  
  clearCart: () => set({ items: [], customerId: null, discount: 0 }),
  
  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.subtotal, 0)
  },
  
  getTax: () => {
    const subtotal = get().getSubtotal()
    const discount = get().discount
    return (subtotal - discount) * TAX_RATE
  },
  
  getTotal: () => {
    const subtotal = get().getSubtotal()
    const discount = get().discount
    const tax = get().getTax()
    return subtotal - discount + tax
  },
}))

// ==================== NOTIFICATIONS STORE ====================
interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void
  markAsRead: (id: number) => void
  markAllAsRead: () => void
  clearNotifications: () => void
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,
      
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: Date.now(),
          read: false,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1,
        }))
      },
      
      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }))
      },
      
      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }))
      },
      
      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
    }),
    {
      name: 'huguito-notifications',
    }
  )
)

// ==================== UI STORE ====================
interface UIState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: 'huguito-ui',
    }
  )
)
