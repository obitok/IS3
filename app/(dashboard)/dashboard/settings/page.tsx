'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useToast } from '@/hooks/use-toast'
import { useTheme } from 'next-themes'
import {
  Settings as SettingsIcon,
  User,
  Store,
  Palette,
  Bell,
  Shield,
  Loader2,
  Save,
  Sun,
  Moon,
} from 'lucide-react'

const VALID_TABS = ['profile', 'business', 'appearance', 'notifications'] as const
type SettingsTab = (typeof VALID_TABS)[number]

export default function SettingsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, setAuth, token } = useAuthStore()
  const requestedTab = searchParams.get('tab')
  const activeTab: SettingsTab = (() => {
    if (!VALID_TABS.includes(requestedTab as SettingsTab)) return 'profile'
    if (requestedTab === 'business' && user?.role !== 'ADMIN') return 'profile'
    return requestedTab as SettingsTab
  })()
  const { toast } = useToast()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const isAdmin = user?.role === 'ADMIN'

  // Profile form
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileData, setProfileData] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
  })

  // Password form
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordData, setPasswordData] = useState({
    current: '',
    next: '',
    confirm: '',
  })

  // Business info
  const [businessLoading, setBusinessLoading] = useState(false)
  const [business, setBusiness] = useState({
    name: 'HUGUITO BEBIDAS',
    ruc: '80012345-6',
    address: 'Asuncion, Paraguay',
    phone: '+595 981 123 456',
    taxRate: '10',
    currency: 'PYG',
  })

  // Preferences
  const [preferences, setPreferences] = useState({
    lowStockAlerts: true,
    saleNotifications: true,
    emailReports: false,
  })

  const darkModeEnabled = theme === 'dark' || (theme === 'system' && resolvedTheme === 'dark')

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileLoading(true)
    try {
      // Simulated update - replace with userApi.update on backend
      await new Promise((r) => setTimeout(r, 600))
      if (user && token) {
        setAuth({ ...user, name: profileData.name, email: profileData.email }, token)
      }
      toast({ title: 'Perfil actualizado', description: 'Tus datos se guardaron correctamente.' })
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordData.next !== passwordData.confirm) {
      toast({
        title: 'Error',
        description: 'Las contraseñas no coinciden.',
        variant: 'destructive',
      })
      return
    }
    if (passwordData.next.length < 8) {
      toast({
        title: 'Error',
        description: 'La contraseña debe tener al menos 8 caracteres.',
        variant: 'destructive',
      })
      return
    }
    setPasswordLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 600))
      setPasswordData({ current: '', next: '', confirm: '' })
      toast({ title: 'Contraseña actualizada', description: 'Tu contraseña se cambió correctamente.' })
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleBusinessSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusinessLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 600))
      toast({ title: 'Negocio actualizado', description: 'La información del negocio se guardó.' })
    } finally {
      setBusinessLoading(false)
    }
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
          <SettingsIcon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Configuracion</h1>
          <p className="text-sm text-muted-foreground">
            Administra tu perfil, el negocio y las preferencias del sistema
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(tab) => router.push(`/dashboard/settings?tab=${tab}`)}
        className="space-y-6"
      >
        <TabsList className={`grid w-full max-w-2xl ${isAdmin ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'}`}>
          <TabsTrigger value="profile" className="gap-2">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Perfil</span>
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="business" className="gap-2">
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">Negocio</span>
            </TabsTrigger>
          )}
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="w-4 h-4" />
            <span className="hidden sm:inline">Apariencia</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Alertas</span>
          </TabsTrigger>
        </TabsList>

        {/* PROFILE */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informacion personal</CardTitle>
              <CardDescription>Actualiza tu nombre y correo electronico</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="text-lg bg-primary/10 text-primary">
                    {getInitials(profileData.name || 'U')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{profileData.name || 'Usuario'}</p>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Shield className="w-3.5 h-3.5" />
                    {user?.role}
                  </div>
                </div>
              </div>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre completo</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Correo electronico</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={profileLoading}>
                  {profileLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Guardar cambios
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seguridad</CardTitle>
              <CardDescription>Cambia tu contraseña. Minimo 8 caracteres.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current">Contraseña actual</Label>
                  <Input
                    id="current"
                    type="password"
                    value={passwordData.current}
                    onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="next">Nueva contraseña</Label>
                    <Input
                      id="next"
                      type="password"
                      value={passwordData.next}
                      onChange={(e) => setPasswordData({ ...passwordData, next: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm">Confirmar contraseña</Label>
                    <Input
                      id="confirm"
                      type="password"
                      value={passwordData.confirm}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" variant="secondary" disabled={passwordLoading}>
                  {passwordLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Shield className="w-4 h-4 mr-2" />
                  )}
                  Actualizar contraseña
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* BUSINESS */}
        <TabsContent value="business" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Datos del negocio</CardTitle>
              <CardDescription>
                Esta informacion aparece en los comprobantes y reportes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBusinessSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="bname">Nombre comercial</Label>
                    <Input
                      id="bname"
                      value={business.name}
                      onChange={(e) => setBusiness({ ...business, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ruc">RUC</Label>
                    <Input
                      id="ruc"
                      value={business.ruc}
                      onChange={(e) => setBusiness({ ...business, ruc: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefono</Label>
                    <Input
                      id="phone"
                      value={business.phone}
                      onChange={(e) => setBusiness({ ...business, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Direccion</Label>
                    <Input
                      id="address"
                      value={business.address}
                      onChange={(e) => setBusiness({ ...business, address: e.target.value })}
                    />
                  </div>
                </div>
                <Separator />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="tax">IVA / Impuesto (%)</Label>
                    <Input
                      id="tax"
                      type="number"
                      value={business.taxRate}
                      onChange={(e) => setBusiness({ ...business, taxRate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Moneda</Label>
                    <Input
                      id="currency"
                      value={business.currency}
                      onChange={(e) => setBusiness({ ...business, currency: e.target.value })}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={businessLoading}>
                  {businessLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Guardar negocio
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* APPEARANCE */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Apariencia</CardTitle>
              <CardDescription>Personaliza como se ve el sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  {darkModeEnabled ? (
                    <Moon className="w-5 h-5 text-primary" />
                  ) : (
                    <Sun className="w-5 h-5 text-primary" />
                  )}
                  <div>
                    <p className="font-medium">Modo oscuro</p>
                    <p className="text-sm text-muted-foreground">
                      Usa el tema oscuro en toda la aplicacion
                    </p>
                  </div>
                </div>
                <Switch
                  checked={darkModeEnabled}
                  onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* NOTIFICATIONS */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Alertas y notificaciones</CardTitle>
              <CardDescription>Controla que notificaciones quieres recibir</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">Alertas de stock bajo</p>
                  <p className="text-sm text-muted-foreground">
                    Avisa cuando un producto llegue a su stock minimo
                  </p>
                </div>
                <Switch
                  checked={preferences.lowStockAlerts}
                  onCheckedChange={(v) => setPreferences({ ...preferences, lowStockAlerts: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">Notificaciones de venta</p>
                  <p className="text-sm text-muted-foreground">
                    Recibe un aviso cada vez que se registra una venta
                  </p>
                </div>
                <Switch
                  checked={preferences.saleNotifications}
                  onCheckedChange={(v) => setPreferences({ ...preferences, saleNotifications: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">Reportes por correo</p>
                  <p className="text-sm text-muted-foreground">
                    Envia un resumen de ventas diario a tu correo
                  </p>
                </div>
                <Switch
                  checked={preferences.emailReports}
                  onCheckedChange={(v) => setPreferences({ ...preferences, emailReports: v })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
