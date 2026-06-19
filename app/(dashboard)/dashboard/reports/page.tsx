'use client'

import { useEffect, useState, useCallback } from 'react'
import { saleApi, dashboardApi } from '@/lib/api'
import type { Sale, DashboardStats, PaginatedResponse, PaymentMethod } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import {
  Search,
  FileDown,
  BarChart3,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  Calendar,
  Banknote,
  Building2,
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { PAYMENT_METHOD_LABELS, TAX_LABEL } from '@/lib/config'
import { formatChartCurrency, formatCurrency } from '@/lib/formatters'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']
const AXIS_COLOR = 'var(--muted-foreground)'
const GRID_COLOR = 'var(--border)'
const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--popover-foreground)',
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
}
const TOOLTIP_TEXT_STYLE = {
  color: 'var(--popover-foreground)',
}

const paymentMethodIcons: Record<PaymentMethod, typeof Banknote> = {
  CASH: Banknote,
  TRANSFER: Building2,
}

export default function ReportsPage() {
  const [sales, setSales] = useState<PaginatedResponse<Sale> | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)

  const loadSales = useCallback(async () => {
    try {
      const data = await saleApi.getAll({
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        page,
        pageSize,
      })
      setSales(data)
    } catch (error) {
      console.error('Error loading sales:', error)
    }
  }, [search, statusFilter, page])

  const loadStats = async () => {
    try {
      const data = await dashboardApi.getStats()
      setStats(data)
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadSales(), loadStats()])
      setLoading(false)
    }

    init()
  }, [loadSales])

  useEffect(() => {
    loadSales()
  }, [loadSales])

  const openDetailModal = async (saleId: number) => {
    setLoadingDetail(true)
    setIsDetailOpen(true)

    try {
      const sale = await saleApi.getById(saleId)
      setSelectedSale(sale)
    } catch (error) {
      console.error('Error loading sale detail:', error)
    } finally {
      setLoadingDetail(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { class: string; label: string }> = {
      COMPLETED: { class: 'badge-success', label: 'Completada' },
      PENDING: { class: 'badge-warning', label: 'Pendiente' },
      CANCELLED: { class: 'badge-danger', label: 'Cancelada' },
    }

    const badge = badges[status] || { class: '', label: status }

    return (
      <Badge variant="outline" className={badge.class}>
        {badge.label}
      </Badge>
    )
  }

  const exportToPDF = () => {
    if (!sales) return

    const doc = new jsPDF()

    doc.setFontSize(20)
    doc.text('HUGUITO BEBIDAS', 105, 20, { align: 'center' })
    doc.setFontSize(14)
    doc.text('Reporte de Ventas', 105, 30, { align: 'center' })
    doc.setFontSize(10)
    doc.text(`Generado: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 105, 38, {
      align: 'center',
    })

    let y = 50
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Codigo', 15, y)
    doc.text('Fecha', 45, y)
    doc.text('Cliente', 85, y)
    doc.text('Total', 145, y)
    doc.text('Estado', 175, y)

    doc.setFont('helvetica', 'normal')
    y += 8

    sales.data.forEach((sale) => {
      if (y > 280) {
        doc.addPage()
        y = 20
      }

      doc.text(sale.code, 15, y)
      doc.text(format(new Date(sale.createdAt), 'dd/MM/yyyy'), 45, y)
      doc.text(sale.customer?.name || 'Sin cliente', 85, y)
      doc.text(formatCurrency(sale.total), 145, y)
      doc.text(sale.status === 'COMPLETED' ? 'Completada' : sale.status, 175, y)
      y += 7
    })

    y += 10
    doc.setFont('helvetica', 'bold')
    doc.text(`Total de ventas: ${sales.total}`, 15, y)

    const totalRevenue = sales.data
      .filter((sale) => sale.status === 'COMPLETED')
      .reduce((sum, sale) => sum + sale.total, 0)

    doc.text(`Ingresos totales: ${formatCurrency(totalRevenue)}`, 15, y + 7)

    doc.save('reporte-ventas.pdf')
  }

  const exportToExcel = () => {
    if (!sales) return

    const data = sales.data.map((sale) => ({
      Codigo: sale.code,
      Fecha: format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm'),
      Cliente: sale.customer?.name || 'Sin cliente',
      Vendedor: sale.user?.name || '-',
      Subtotal: sale.subtotal,
      Descuento: sale.discount,
      IVA: sale.tax,
      Total: sale.total,
      'Metodo de Pago': PAYMENT_METHOD_LABELS[sale.paymentMethod],
      Estado:
        sale.status === 'COMPLETED'
          ? 'Completada'
          : sale.status === 'CANCELLED'
            ? 'Cancelada'
            : 'Pendiente',
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(wb, ws, 'Ventas')
    XLSX.writeFile(wb, 'reporte-ventas.xlsx')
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reportes</h1>
          <p className="text-muted-foreground">
            Analiza las ventas y genera informes
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToPDF}>
            <FileDown className="w-4 h-4 mr-2" />
            PDF
          </Button>

          <Button variant="outline" onClick={exportToExcel}>
            <FileDown className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sales">
            <ShoppingCart className="w-4 h-4 mr-2" />
            Historial de Ventas
          </TabsTrigger>

          <TabsTrigger value="analytics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analiticas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por codigo o cliente..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      setPage(1)
                    }}
                    className="pl-9"
                  />
                </div>

                <Select
                  value={statusFilter}
                  onValueChange={(value) => {
                    setStatusFilter(value)
                    setPage(1)
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="COMPLETED">Completadas</SelectItem>
                    <SelectItem value="PENDING">Pendientes</SelectItem>
                    <SelectItem value="CANCELLED">Canceladas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {sales?.data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">No se encontraron ventas</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Codigo</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Pago</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {sales?.data.map((sale) => {
                          const PaymentIcon = paymentMethodIcons[sale.paymentMethod]

                          return (
                            <TableRow key={sale.id} className="table-row-hover">
                              <TableCell>
                                <code className="text-xs bg-muted px-2 py-1 rounded">
                                  {sale.code}
                                </code>
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-2 text-sm">
                                  <Calendar className="w-4 h-4 text-muted-foreground" />
                                  {format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm')}
                                </div>
                              </TableCell>

                              <TableCell>
                                {sale.customer?.name || (
                                  <span className="text-muted-foreground">
                                    Sin cliente
                                  </span>
                                )}
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <PaymentIcon className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-sm">
                                    {PAYMENT_METHOD_LABELS[sale.paymentMethod]}
                                  </span>
                                </div>
                              </TableCell>

                              <TableCell className="text-right font-medium">
                                {formatCurrency(sale.total)}
                              </TableCell>

                              <TableCell>{getStatusBadge(sale.status)}</TableCell>

                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openDetailModal(sale.id)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {sales && sales.totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t">
                      <p className="text-sm text-muted-foreground">
                        Mostrando {(page - 1) * pageSize + 1} -{' '}
                        {Math.min(page * pageSize, sales.total)} de {sales.total}
                      </p>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={page === 1}
                          onClick={() => setPage(page - 1)}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>

                        <span className="text-sm px-2">
                          {page} / {sales.totalPages}
                        </span>

                        <Button
                          variant="outline"
                          size="icon"
                          disabled={page === sales.totalPages}
                          onClick={() => setPage(page + 1)}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {stats && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Tendencia de Ventas</CardTitle>
                    <CardDescription>Ingresos de los ultimos 7 dias</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stats.salesByDay}>
                          <defs>
                            <linearGradient id="colorRevenue2" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                          </defs>

                          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} strokeOpacity={0.8} />

                          <XAxis
                            dataKey="date"
                            stroke={AXIS_COLOR}
                            fontSize={12}
                            tickFormatter={(value) =>
                              format(new Date(value), 'EEE', { locale: es })
                            }
                          />

                          <YAxis
                            stroke={AXIS_COLOR}
                            fontSize={12}
                            tickFormatter={(value) => formatChartCurrency(value)}
                          />

                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={TOOLTIP_TEXT_STYLE}
                            itemStyle={TOOLTIP_TEXT_STYLE}
                            labelFormatter={(value) =>
                              format(new Date(value), "EEEE d 'de' MMMM", {
                                locale: es,
                              })
                            }
                            formatter={(value: number) => [
                              formatCurrency(value),
                              'Ingresos',
                            ]}
                          />

                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorRevenue2)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Metodos de Pago</CardTitle>
                    <CardDescription>Distribucion por tipo</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={stats.salesByPaymentMethod.filter((method) => method.count > 0)}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="total"
                          >
                            {stats.salesByPaymentMethod.map((_, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={TOOLTIP_TEXT_STYLE}
                            itemStyle={TOOLTIP_TEXT_STYLE}
                            formatter={(value: number, _, entry) => [
                              formatCurrency(value),
                              PAYMENT_METHOD_LABELS[entry.payload.method as PaymentMethod],
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex justify-center gap-6 mt-4">
                      {stats.salesByPaymentMethod
                        .filter((method) => method.count > 0)
                        .map((method, index) => (
                          <div key={method.method} className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="text-sm text-muted-foreground">
                              {PAYMENT_METHOD_LABELS[method.method]}
                            </span>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Productos Mas Vendidos</CardTitle>
                  <CardDescription>Top 5 productos por ingresos</CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={stats.topProducts.map((product) => ({
                          name:
                            product.product.name.length > 20
                              ? `${product.product.name.slice(0, 20)}...`
                              : product.product.name,
                          revenue: product.revenue,
                          quantity: product.totalSold,
                        }))}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} strokeOpacity={0.8} />

                        <XAxis
                          type="number"
                          stroke={AXIS_COLOR}
                          fontSize={12}
                          tickFormatter={(value) => formatChartCurrency(value)}
                        />

                        <YAxis
                          type="category"
                          dataKey="name"
                          stroke={AXIS_COLOR}
                          fontSize={12}
                          width={150}
                        />

                        <Tooltip
                          contentStyle={TOOLTIP_STYLE}
                          labelStyle={TOOLTIP_TEXT_STYLE}
                          itemStyle={TOOLTIP_TEXT_STYLE}
                          formatter={(value: number, name) => [
                            name === 'revenue' ? formatCurrency(value) : `${value} uds`,
                            name === 'revenue' ? 'Ingresos' : 'Cantidad',
                          ]}
                        />

                        <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalle de Venta</DialogTitle>
          </DialogHeader>

          {loadingDetail ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : selectedSale ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Codigo</p>
                  <p className="font-medium">{selectedSale.code}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Fecha</p>
                  <p className="font-medium">
                    {format(new Date(selectedSale.createdAt), 'dd/MM/yyyy HH:mm')}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Cliente</p>
                  <p className="font-medium">
                    {selectedSale.customer?.name || 'Sin cliente'}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Vendedor</p>
                  <p className="font-medium">{selectedSale.user?.name || '-'}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Metodo de Pago</p>
                  <p className="font-medium">
                    {PAYMENT_METHOD_LABELS[selectedSale.paymentMethod]}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  {getStatusBadge(selectedSale.status)}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-3">Productos</p>

                <div className="space-y-2">
                  {selectedSale.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} x {formatCurrency(item.unitPrice)}
                        </p>
                      </div>

                      <p className="font-medium">{formatCurrency(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(selectedSale.subtotal)}</span>
                </div>

                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuento</span>
                    <span className="text-destructive">
                      -{formatCurrency(selectedSale.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{TAX_LABEL}</span>
                  <span>{formatCurrency(selectedSale.tax)}</span>
                </div>

                <div className="flex justify-between text-lg font-bold pt-2">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatCurrency(selectedSale.total)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
