'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { productApi, customerApi } from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import type { Product, Customer } from '@/types'
import { Search, Package, Users, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { formatCurrency } from '@/lib/formatters'

export function GlobalSearch() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])

  const canSearchCustomers = user?.role === 'ADMIN' || user?.role === 'VENDEDOR'

  const performSearch = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim()

    if (trimmed.length < 2) {
      setProducts([])
      setCustomers([])
      return
    }

    setLoading(true)
    try {
      const [productResult, customerResult] = await Promise.all([
        productApi.getAll({ search: trimmed, pageSize: 5 }),
        canSearchCustomers
          ? customerApi.getAll({ search: trimmed, pageSize: 5 })
          : Promise.resolve({ data: [] as Customer[], total: 0, page: 1, pageSize: 5, totalPages: 0 }),
      ])
      setProducts(productResult.data)
      setCustomers(customerResult.data)
    } catch (error) {
      console.error('Search error:', error)
      setProducts([])
      setCustomers([])
    } finally {
      setLoading(false)
    }
  }, [canSearchCustomers])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (open) {
        performSearch(query)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query, open, performSearch])

  const handleNavigate = (path: string) => {
    setOpen(false)
    setQuery('')
    router.push(path)
  }

  const handleSubmit = () => {
    const trimmed = query.trim()
    if (!trimmed) return

    if (products.length > 0) {
      handleNavigate(`/dashboard/products?search=${encodeURIComponent(trimmed)}`)
      return
    }

    if (customers.length > 0 && canSearchCustomers) {
      handleNavigate(`/dashboard/customers?search=${encodeURIComponent(trimmed)}`)
      return
    }

    handleNavigate(`/dashboard/products?search=${encodeURIComponent(trimmed)}`)
  }

  const hasResults = products.length > 0 || customers.length > 0

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar productos, clientes..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => {
              if (query.trim().length >= 2) setOpen(true)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSubmit()
              }
              if (e.key === 'Escape') {
                setOpen(false)
              }
            }}
            className="w-64 lg:w-80 pl-9 bg-input"
          />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-80 p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command shouldFilter={false}>
          <CommandList>
            {loading && (
              <div className="flex items-center justify-center py-6 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Buscando...
              </div>
            )}
            {!loading && query.trim().length < 2 && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Escribe al menos 2 caracteres para buscar
              </div>
            )}
            {!loading && query.trim().length >= 2 && !hasResults && (
              <CommandEmpty>No se encontraron resultados</CommandEmpty>
            )}
            {!loading && products.length > 0 && (
              <CommandGroup heading="Productos">
                {products.map((product) => (
                  <CommandItem
                    key={`product-${product.id}`}
                    value={`product-${product.id}`}
                    onSelect={() =>
                      handleNavigate(`/dashboard/products?search=${encodeURIComponent(product.name)}`)
                    }
                  >
                    <Package className="w-4 h-4" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {product.sku} · {formatCurrency(product.price)}
                      </p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {!loading && customers.length > 0 && (
              <CommandGroup heading="Clientes">
                {customers.map((customer) => (
                  <CommandItem
                    key={`customer-${customer.id}`}
                    value={`customer-${customer.id}`}
                    onSelect={() =>
                      handleNavigate(`/dashboard/customers?search=${encodeURIComponent(customer.name)}`)
                    }
                  >
                    <Users className="w-4 h-4" />
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {customer.dni}
                        {customer.email ? ` · ${customer.email}` : ''}
                      </p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
