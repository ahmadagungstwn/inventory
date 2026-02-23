import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime, formatReason } from '@/lib/formatters'
import { queryKeys } from '@/lib/query-keys'
import { getDashboardSummary } from '@/mocks/api'
import type { MovementReason } from '@/types/domain'

const reasonVariant: Record<MovementReason, 'outline' | 'secondary' | 'destructive'> = {
  RESTOCK: 'secondary',
  TRANSFER: 'outline',
  SALE: 'outline',
  DAMAGE: 'destructive',
  RETURN: 'secondary',
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array.from({ length: 3 })].map((_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Skeleton className="h-72 rounded-xl xl:col-span-2" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: getDashboardSummary,
  })

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load dashboard</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Try refreshing the page.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Pulse"
        description="Live view of stock distribution, movement velocity, and ledger activity."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Stock</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{data.kpis.totalStock}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Low Stock SKUs</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold text-amber-600">
            {data.kpis.lowStockCount}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Movements Today
            </CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{data.kpis.movementsToday}</CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Movement Velocity (Best Sellers)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.movementVelocity}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="sku" fontSize={12} />
                <Tooltip />
                <Bar dataKey="soldUnits" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.stockDistribution.map((row) => (
              <div key={row.locationId} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{row.locationName}</span>
                  <span className="text-muted-foreground">
                    {row.quantity} ({row.percentage}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-chart-1 transition-all"
                    style={{ width: `${Math.max(row.percentage, 5)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Audit Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.auditFeed.map((entry, index) => (
            <div key={entry.id}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={reasonVariant[entry.reason]}>{formatReason(entry.reason)}</Badge>
                <p className="text-sm text-muted-foreground">
                  {formatDateTime(entry.createdAt)}
                </p>
              </div>
              <p className="mt-1 text-sm">{entry.sentence}</p>
              {index < data.auditFeed.length - 1 ? <Separator className="mt-4" /> : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
