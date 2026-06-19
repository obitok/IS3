'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuthStore, useUIStore } from '@/lib/store'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  UserCog,
  BarChart3, 
  Boxes, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Wine,
  LogOut
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const navItems = [
  { 
    href: '/dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard,
    roles: ['ADMIN', 'VENDEDOR', 'CLIENTE']
  },
  { 
    href: '/dashboard/products', 
    label: 'Productos', 
    icon: Package,
    roles: ['ADMIN', 'VENDEDOR', 'CLIENTE']
  },
  { 
    href: '/dashboard/sales', 
    label: 'Ventas', 
    icon: ShoppingCart,
    roles: ['ADMIN', 'VENDEDOR']
  },
  { 
    href: '/dashboard/customers', 
    label: 'Clientes', 
    icon: Users,
    roles: ['ADMIN', 'VENDEDOR']
  },
  { 
    href: '/dashboard/users', 
    label: 'Usuarios', 
    icon: UserCog,
    roles: ['ADMIN']
  },
  { 
    href: '/dashboard/inventory', 
    label: 'Inventario', 
    icon: Boxes,
    roles: ['ADMIN']
  },
  { 
    href: '/dashboard/reports', 
    label: 'Reportes', 
    icon: BarChart3,
    roles: ['ADMIN', 'VENDEDOR']
  },
  { 
    href: '/dashboard/settings', 
    label: 'Configuracion', 
    icon: Settings,
    roles: ['ADMIN', 'VENDEDOR', 'CLIENTE']
  },
]

interface SidebarProps {
  mobileOpen?: boolean
  onNavigate?: () => void
}

export function Sidebar({ mobileOpen = false, onNavigate }: SidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  const filteredNavItems = navItems.filter((item) => 
    user && item.roles.includes(user.role)
  )

  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={cn(
            'flex items-center h-16 border-b border-sidebar-border px-4',
            sidebarCollapsed ? 'justify-center' : 'gap-3'
          )}>
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Wine className="w-5 h-5 text-primary" />
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden">
                <h1 className="font-bold text-lg gradient-text truncate">HUGUITO</h1>
                <p className="text-xs text-muted-foreground truncate">Bebidas</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-2">
            <ul className="space-y-1">
              {filteredNavItems.map((item) => {
                const isActive = pathname === item.href || 
                  (item.href !== '/dashboard' && pathname.startsWith(item.href))
                
                const NavLink = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                      'hover:bg-sidebar-accent',
                      isActive 
                        ? 'bg-primary/10 text-primary' 
                        : 'text-sidebar-foreground/70 hover:text-sidebar-foreground',
                      sidebarCollapsed && 'justify-center px-2'
                    )}
                  >
                    <item.icon className={cn(
                      'shrink-0 transition-colors',
                      isActive ? 'text-primary' : '',
                      sidebarCollapsed ? 'w-5 h-5' : 'w-5 h-5'
                    )} />
                    {!sidebarCollapsed && (
                      <span className="font-medium truncate">{item.label}</span>
                    )}
                  </Link>
                )

                if (sidebarCollapsed) {
                  return (
                    <li key={item.href}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          {NavLink}
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          {item.label}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  )
                }

                return <li key={item.href}>{NavLink}</li>
              })}
            </ul>
          </nav>

          {/* User & Toggle */}
          <div className="border-t border-sidebar-border p-2 space-y-2">
            {/* Collapse toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className={cn(
                'w-full justify-center text-muted-foreground hover:text-foreground',
                !sidebarCollapsed && 'justify-end'
              )}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <>
                  <span className="mr-2 text-xs">Colapsar</span>
                  <ChevronLeft className="w-4 h-4" />
                </>
              )}
            </Button>

            {/* Logout */}
            {sidebarCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full justify-center text-muted-foreground hover:text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  Cerrar sesion
                </TooltipContent>
              </Tooltip>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar sesion
              </Button>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  )
}
