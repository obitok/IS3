'use client'

import { useEffect, useState, useCallback } from 'react'
import { productApi, customerApi, saleApi } from '@/lib/api'
import { useAuthStore, useCartStore } from '@/lib/store'
import type { Product, Customer, PaymentMethod } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Banknote,
  Building2,
  User,
  Loader2,
  Check,
  Package,
  X,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { TAX_LABEL } from '@/lib/config'
import { formatCurrency } from '@/lib/formatters'

export default function SalesPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const {
    items,
    customerId,
    discount,
    addItem,
    removeItem,
    updateQuantity,
    setCustomer,
    setDiscount,
    clearCart,
    getSubtotal,
    getTax,
    getTotal,
  } = useCartStore()

  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [lastSaleCode, setLastSaleCode] = useState('')

  const loadProducts = useCallback(async () => {
    try {
      const data = await productApi.getAll({
        search: search || undefined,
        pageSize: 50,
      })
      setProducts(data.data.filter((p) => p.stock > 0))
    } catch (error) {
      console.error('Error loading products:', error)
    }
  }, [search])

  const loadCustomers = async () => {
    try {
      const data = await customerApi.getAll({ pageSize: 100 })
      setCustomers(data.data)
    } catch (error) {
      console.error('Error loading customers:', error)
    }
  }

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadProducts(), loadCustomers()])
      setLoading(false)
    }
    init()
  }, [loadProducts])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts()
    }, 300)

    return () => clearTimeout(timer)
  }, [search, loadProducts])

  const handleAddProduct = (product: Product) => {
    const existingItem = items.find((item) => item.product.id === product.id)
    const currentQty = existingItem?.quantity || 0

    if (currentQty >= product.stock) {
      return
    }

    addItem(product, 1)
  }

  const handleProcessSale = async () => {
    if (items.length === 0) return

    setProcessing(true)

    try {
      const sale = await saleApi.create(
        {
          customerId: customerId || undefined,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
          discount,
          paymentMethod,
        },
        user?.id || 1
      )

      setLastSaleCode(sale.code)
      setShowSuccessModal(true)
      clearCart()
      loadProducts()
    } catch (error) {
      console.error('Error processing sale:', error)
    } finally {
      setProcessing(false)
    }
  }

  const selectedCustomer = customers.find((c) => c.id === customerId)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-8rem)]">
      <div className="flex flex-col lg:flex-row gap-6 h-full">
        {/* Products Section */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="mb-4">
            <h1 className="text-2xl font-bold">Punto de Venta</h1>
            <p className="text-muted-foreground">
              Selecciona productos para agregar a la venta
            </p>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar productos por nombre o SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Products Grid */}
          <ScrollArea className="flex-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
              {products.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12">
                  <Package className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No se encontraron productos</p>
                </div>
              ) : (
                products.map((product) => {
                  const inCart = items.find((item) => item.product.id === product.id)
                  const isOutOfStock = inCart && inCart.quantity >= product.stock

                  return (
                    <Card
                      key={product.id}
                      className={`cursor-pointer transition-all hover:border-primary/50 ${
                        inCart ? 'border-primary bg-primary/5' : ''
                      } ${isOutOfStock ? 'opacity-50' : ''}`}
                      onClick={() => !isOutOfStock && handleAddProduct(product)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <Package className="w-5 h-5 text-muted-foreground" />
                          </div>
                          {inCart && (
                            <Badge variant="default" className="text-xs">
                              {inCart.quantity}
                            </Badge>
                          )}
                        </div>

                        <h3 className="font-medium text-sm line-clamp-2 mb-1">
                          {product.name}
                        </h3>

                        <p className="text-xs text-muted-foreground mb-2">
                          Stock: {product.stock}
                        </p>

                        <p className="font-bold text-primary">
                          {formatCurrency(product.price)}
                        </p>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Cart Section */}
        <Card className="w-full lg:w-[400px] flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Carrito
              </CardTitle>

              {items.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={clearCart}
                >
                  <X className="w-4 h-4 mr-1" />
                  Vaciar
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col min-h-0 p-4 pt-0">
            {/* Customer Selection */}
            <div className="mb-4">
              <label className="text-sm font-medium mb-2 block">
                Cliente (opcional)
              </label>

              <Select
                value={customerId?.toString() || 'none'}
                onValueChange={(value) =>
                  setCustomer(value === 'none' ? null : parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar cliente">
                    {selectedCustomer ? (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {selectedCustomer.name}
                      </div>
                    ) : (
                      'Sin cliente'
                    )}
                  </SelectValue>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="none">Sin cliente</SelectItem>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id.toString()}>
                      {customer.name} - {customer.dni}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Cart Items */}
            <ScrollArea className="flex-1 -mx-4 px-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">El carrito esta vacio</p>
                  <p className="text-sm text-muted-foreground">
                    Selecciona productos para agregar
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(item.unitPrice)} c/u
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                        >
                          <Minus className="w-3 h-3" />
                        </Button>

                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>

                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.product.stock}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>

                      <div className="text-right min-w-[80px]">
                        <p className="font-semibold">
                          {formatCurrency(item.subtotal)}
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => removeItem(item.product.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {items.length > 0 && (
              <>
                <Separator className="my-4" />

                {/* Discount */}
                <div className="mb-4">
                  <label className="text-sm font-medium mb-2 block">
                    Descuento (Gs.)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={discount || ''}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>

                {/* Payment Method */}
                <div className="mb-4">
                  <label className="text-sm font-medium mb-2 block">
                    Metodo de Pago
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={paymentMethod === 'CASH' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('CASH')}
                      className="flex flex-col h-auto py-3"
                    >
                      <Banknote className="w-5 h-5 mb-1" />
                      <span className="text-xs">Efectivo</span>
                    </Button>

                    <Button
                      variant={paymentMethod === 'TRANSFER' ? 'default' : 'outline'}
                      onClick={() => setPaymentMethod('TRANSFER')}
                      className="flex flex-col h-auto py-3"
                    >
                      <Building2 className="w-5 h-5 mb-1" />
                      <span className="text-xs">Transfer.</span>
                    </Button>
                  </div>
                </div>

                {/* Totals */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(getSubtotal())}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Descuento</span>
                      <span className="text-destructive">
                        -{formatCurrency(discount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{TAX_LABEL}</span>
                    <span>{formatCurrency(getTax())}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(getTotal())}</span>
                  </div>
                </div>

                {/* Process Button */}
                <Button
                  className="w-full h-12 text-lg"
                  onClick={handleProcessSale}
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Procesar Venta
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="text-center">
          <DialogHeader>
            <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-chart-2" />
            </div>

            <DialogTitle className="text-xl">Venta Exitosa</DialogTitle>

            <DialogDescription>
              La venta ha sido procesada correctamente
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <p className="text-sm text-muted-foreground">Codigo de venta</p>
            <p className="text-2xl font-bold text-primary">{lastSaleCode}</p>
          </div>

          <DialogFooter className="sm:justify-center gap-2">
            <Button variant="outline" onClick={() => setShowSuccessModal(false)}>
              Nueva Venta
            </Button>

            <Button onClick={() => router.push('/dashboard/reports')}>
              Ver Historial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
