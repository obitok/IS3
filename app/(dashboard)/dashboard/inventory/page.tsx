'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/lib/store'
import { productApi, stockApi } from '@/lib/api'
import type { Product, StockMovement } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Package,
  Search,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  History,
  Loader2,
  Plus,
  Minus,
  Edit,
  Bell,
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function InventoryPage() {
  const { user } = useAuthStore()
  const [products, setProducts] = useState<Product[]>([])
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showMovementModal, setShowMovementModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [movementType, setMovementType] = useState<'IN' | 'OUT' | 'ADJUSTMENT'>('IN')
  const [movementQuantity, setMovementQuantity] = useState('')
  const [movementReason, setMovementReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const canManageStock = user?.role === 'ADMIN' || user?.role === 'VENDEDOR'

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [productsRes, lowStock, movementsRes] = await Promise.all([
        productApi.getAll({ pageSize: 100 }),
        productApi.getLowStock(),
        stockApi.getMovements(),
      ])
      setProducts(productsRes.data)
      setLowStockProducts(lowStock)
      setMovements(movementsRes)
    } catch (error) {
      console.error('Error loading inventory:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleMovement = async () => {
    if (!selectedProduct || !movementQuantity) return

    try {
      setSubmitting(true)
      await productApi.updateStock(
        selectedProduct.id,
        parseInt(movementQuantity),
        movementType,
        movementReason
      )
      await loadData()
      setShowMovementModal(false)
      resetMovementForm()
    } catch (error) {
      console.error('Error updating stock:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const resetMovementForm = () => {
    setSelectedProduct(null)
    setMovementType('IN')
    setMovementQuantity('')
    setMovementReason('')
  }

  const openMovementModal = (product: Product, type: 'IN' | 'OUT' | 'ADJUSTMENT') => {
    setSelectedProduct(product)
    setMovementType(type)
    setShowMovementModal(true)
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const getStockStatus = (product: Product) => {
    if (product.stock === 0) return { label: 'Sin stock', variant: 'destructive' as const }
    if (product.stock <= product.minStock) return { label: 'Stock bajo', variant: 'outline' as const, className: 'badge-warning' }
    return { label: 'Normal', variant: 'default' as const }
  }

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'IN':
        return <ArrowUp className="w-4 h-4 text-green-500" />
      case 'OUT':
        return <ArrowDown className="w-4 h-4 text-red-500" />
      default:
        return <RefreshCw className="w-4 h-4 text-blue-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Control de Inventario</h1>
          <p className="text-muted-foreground">Gestiona el stock de tus productos</p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className="border-warning/50 bg-warning/5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-warning" />
              <CardTitle className="text-lg text-warning">Alerta de Stock Bajo</CardTitle>
            </div>
            <CardDescription>
              {lowStockProducts.length} producto(s) necesitan reabastecimiento
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStockProducts.slice(0, 5).map((product) => (
                <Badge key={product.id} variant="outline" className="border-warning text-warning">
                  {product.name} ({product.stock}/{product.minStock})
                </Badge>
              ))}
              {lowStockProducts.length > 5 && (
                <Badge variant="outline" className="border-warning text-warning">
                  +{lowStockProducts.length - 5} mas
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Productos
            </CardTitle>
            <Package className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Stock Normal
            </CardTitle>
            <Package className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {products.filter((p) => p.stock > p.minStock).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Stock Bajo
            </CardTitle>
            <AlertTriangle className="w-4 h-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{lowStockProducts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sin Stock
            </CardTitle>
            <AlertTriangle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {products.filter((p) => p.stock === 0).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="inventory" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inventory">Inventario</TabsTrigger>
          <TabsTrigger value="movements">Historial de Movimientos</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar producto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Products Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-center">Stock Actual</TableHead>
                  <TableHead className="text-center">Stock Minimo</TableHead>
                  <TableHead className="text-center">Estado</TableHead>
                  {canManageStock && <TableHead className="text-right">Acciones</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canManageStock ? 6 : 5} className="text-center py-8">
                      <Package className="w-12 h-12 mx-auto text-muted-foreground/50 mb-2" />
                      <p className="text-muted-foreground">No se encontraron productos</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => {
                    const status = getStockStatus(product)
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.brand}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span
                            className={`font-bold ${
                              product.stock === 0
                                ? 'text-destructive'
                                : product.stock <= product.minStock
                                ? 'text-warning'
                                : 'text-green-500'
                            }`}
                          >
                            {product.stock}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">{product.minStock}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={status.variant} className={status.className}>
                            {status.label}
                          </Badge>
                        </TableCell>
                        {canManageStock && (
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openMovementModal(product, 'IN')}
                                title="Entrada de stock"
                              >
                                <Plus className="w-4 h-4 text-green-500" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openMovementModal(product, 'OUT')}
                                title="Salida de stock"
                              >
                                <Minus className="w-4 h-4 text-red-500" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openMovementModal(product, 'ADJUSTMENT')}
                                title="Ajustar stock"
                              >
                                <Edit className="w-4 h-4 text-blue-500" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="w-5 h-5" />
                <CardTitle>Historial de Movimientos</CardTitle>
              </div>
              <CardDescription>
                Registro de todas las entradas, salidas y ajustes de inventario
              </CardDescription>
            </CardHeader>
            <CardContent>
              {movements.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-muted-foreground">No hay movimientos registrados</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Producto</TableHead>
                      <TableHead className="text-center">Cantidad</TableHead>
                      <TableHead>Motivo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {movements.map((movement) => {
                      const product = products.find((p) => p.id === movement.productId)
                      return (
                        <TableRow key={movement.id}>
                          <TableCell className="text-sm">
                            {format(new Date(movement.createdAt), 'dd MMM yyyy HH:mm', {
                              locale: es,
                            })}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getMovementIcon(movement.type)}
                              <span>
                                {movement.type === 'IN'
                                  ? 'Entrada'
                                  : movement.type === 'OUT'
                                  ? 'Salida'
                                  : 'Ajuste'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{product?.name || 'Producto eliminado'}</TableCell>
                          <TableCell className="text-center">
                            <span
                              className={
                                movement.type === 'IN'
                                  ? 'text-green-500'
                                  : movement.type === 'OUT'
                                  ? 'text-red-500'
                                  : 'text-blue-500'
                              }
                            >
                              {movement.type === 'IN' ? '+' : movement.type === 'OUT' ? '-' : ''}
                              {Math.abs(movement.quantity)}
                            </span>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {movement.reason || '-'}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Movement Modal */}
      <Dialog open={showMovementModal} onOpenChange={setShowMovementModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {movementType === 'IN'
                ? 'Registrar Entrada'
                : movementType === 'OUT'
                ? 'Registrar Salida'
                : 'Ajustar Stock'}
            </DialogTitle>
            <DialogDescription>
              {selectedProduct && `Producto: ${selectedProduct.name}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="movementType">Tipo de Movimiento</Label>
              <Select
                value={movementType}
                onValueChange={(v) => setMovementType(v as 'IN' | 'OUT' | 'ADJUSTMENT')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN">Entrada (agregar stock)</SelectItem>
                  <SelectItem value="OUT">Salida (reducir stock)</SelectItem>
                  <SelectItem value="ADJUSTMENT">Ajuste (establecer cantidad)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">
                {movementType === 'ADJUSTMENT' ? 'Nueva Cantidad' : 'Cantidad'}
              </Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={movementQuantity}
                onChange={(e) => setMovementQuantity(e.target.value)}
                placeholder={
                  movementType === 'ADJUSTMENT'
                    ? `Stock actual: ${selectedProduct?.stock || 0}`
                    : 'Cantidad'
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Motivo (opcional)</Label>
              <Textarea
                id="reason"
                value={movementReason}
                onChange={(e) => setMovementReason(e.target.value)}
                placeholder="Ej: Reabastecimiento, devolucion, ajuste por inventario..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMovementModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleMovement} disabled={submitting || !movementQuantity}>
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Guardar'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
