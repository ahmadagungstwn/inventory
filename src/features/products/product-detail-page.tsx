import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatReason } from '@/lib/formatters'
import { queryKeys } from '@/lib/query-keys'
import { getProductDetail, getProductTimeline } from '@/mocks/api'

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>()
  const safeProductId = productId ?? ''

  const detailQuery = useQuery({
    queryKey: queryKeys.productDetail(safeProductId),
    queryFn: () => getProductDetail(safeProductId),
    enabled: Boolean(productId),
  })

  const timelineQuery = useQuery({
    queryKey: queryKeys.productTimeline(safeProductId),
    queryFn: () => getProductTimeline(safeProductId),
    enabled: Boolean(productId),
  })

  if (detailQuery.isLoading || timelineQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 rounded-lg" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  if (!detailQuery.data || !timelineQuery.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Product not found</CardTitle>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to="/products">Back to Products</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const { product, locations, totalQuantity } = detailQuery.data

  return (
    <div className="space-y-6">
      <Button variant="ghost" asChild className="-ml-3 w-fit">
        <Link to="/products">
          <ArrowLeft className="size-4" />
          Back to products
        </Link>
      </Button>

      <PageHeader
        title={`${product.name} (${product.sku})`}
        description="SKU-level history and current location distribution."
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Units</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{totalQuantity}</CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Stock by Location</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {locations.map((location) => (
              <div
                key={location.locationId}
                className="rounded-lg border bg-background/70 p-3"
              >
                <p className="text-sm font-medium">{location.locationName}</p>
                <p className="text-xl font-semibold">{location.quantity}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {timelineQuery.data.map((item) => (
            <div key={item.id} className="rounded-xl border bg-background/60 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={item.signedQuantity >= 0 ? 'secondary' : 'outline'}>
                  {item.signedQuantity > 0 ? `+${item.signedQuantity}` : item.signedQuantity}
                </Badge>
                <Badge variant="outline">{formatReason(item.reason)}</Badge>
                <p className="text-sm text-muted-foreground">{item.dateLabel}</p>
              </div>
              <p className="mt-2 text-sm">{item.description}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ref: {item.referenceNo}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
