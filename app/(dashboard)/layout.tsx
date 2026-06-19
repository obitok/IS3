'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore, useUIStore } from '@/lib/store'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, user } = useAuthStore()
  const { sidebarCollapsed } = useUIStore()
  const [isLoading, setIsLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    // Check authentication
    const checkAuth = () => {
      if (!isAuthenticated) {
        router.push('/login')
        return
      }
      setIsLoading(false)
    }

    // Small delay to allow store hydration
    const timer = setTimeout(checkAuth, 100)
    return () => clearTimeout(timer)
  }, [isAuthenticated, router])

  // Role-based access control
  useEffect(() => {
    if (!user || isLoading) return

    const roleAccess: Record<string, string[]> = {
      ADMIN: ['/dashboard', '/dashboard/products', '/dashboard/sales', '/dashboard/customers', '/dashboard/users', '/dashboard/inventory', '/dashboard/reports', '/dashboard/settings'],
      VENDEDOR: ['/dashboard', '/dashboard/products', '/dashboard/sales', '/dashboard/customers', '/dashboard/reports', '/dashboard/settings'],
      CLIENTE: ['/dashboard', '/dashboard/products', '/dashboard/settings'],
    }

    const allowedPaths = roleAccess[user.role] || []
    const currentPath = pathname.split('?')[0]
    
    const hasAccess = allowedPaths.some(path => 
      currentPath === path || currentPath.startsWith(path + '/')
    )

    if (!hasAccess) {
      router.push('/dashboard')
    }
  }, [pathname, user, router, isLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
      />

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main content */}
      <div className={cn(
        'min-h-screen transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}>
        <Header onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />
        
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
