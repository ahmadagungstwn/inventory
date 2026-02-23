import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { queryKeys } from '@/lib/query-keys'
import { getProducts } from '@/mocks/api'

export function ProductsPage() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const debouncedSearch = useMemo(() => search.trim(), [search])

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.products(debouncedSearch),
    queryFn: () => getProducts({ search: debouncedSearch }),
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Track SKU stock levels, location footprint, and low-stock signals."
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
          placeholder="Search SKU or product name"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array.from({ length: 6 })].map((_, index) => (
            <Skeleton key={index} className="h-10 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Total Qty</TableHead>
                <TableHead>Primary Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.sku}</TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.totalQuantity}</TableCell>
                  <TableCell>{product.primaryLocationName}</TableCell>
                  <TableCell>
                    <Badge variant={product.stockStatus === 'LOW' ? 'destructive' : 'secondary'}>
                      {product.stockStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/products/${product.id}`)}
                    >
                      View History
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {data?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No products matched your search.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
