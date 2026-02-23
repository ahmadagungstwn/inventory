import { buildAuditSentence } from '@/lib/formatters'
import { topVelocity } from '@/lib/stock'
import {
  getInventoryState,
  getLocationsState,
  getMovementsState,
  getProductsState,
} from '@/mocks/store'
import type { DashboardSummary, ProductVelocityRow } from '@/types/domain'
import { startOfToday, withDelay } from './shared'

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return withDelay(() => {
    const locations = getLocationsState()
    const products = getProductsState()
    const inventory = getInventoryState()
    const movements = getMovementsState()

    const totalStock = inventory.reduce((sum, row) => sum + row.quantity, 0)

    const totalsByProduct = new Map<string, number>()
    inventory.forEach((row) => {
      totalsByProduct.set(
        row.productId,
        (totalsByProduct.get(row.productId) ?? 0) + row.quantity,
      )
    })

    const lowStockCount = products.filter((product) => {
      const total = totalsByProduct.get(product.id) ?? 0
      return total <= product.reorderLevel
    }).length

    const today = startOfToday().getTime()
    const movementsToday = movements.filter(
      (movement) => new Date(movement.createdAt).getTime() >= today,
    ).length

    const totalsByLocation = new Map<string, number>()
    inventory.forEach((row) => {
      totalsByLocation.set(
        row.locationId,
        (totalsByLocation.get(row.locationId) ?? 0) + row.quantity,
      )
    })

    const stockDistribution = locations
      .map((location) => {
        const qty = totalsByLocation.get(location.id) ?? 0
        const percentage = totalStock === 0 ? 0 : Math.round((qty / totalStock) * 100)
        return {
          locationId: location.id,
          locationName: location.name,
          quantity: qty,
          percentage,
        }
      })
      .sort((a, b) => b.quantity - a.quantity)

    const saleTotals = new Map<string, number>()
    movements
      .filter((movement) => movement.reason === 'SALE')
      .forEach((movement) => {
        saleTotals.set(
          movement.productId,
          (saleTotals.get(movement.productId) ?? 0) + movement.quantity,
        )
      })

    const movementVelocity: ProductVelocityRow[] = products.map((product) => ({
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      soldUnits: saleTotals.get(product.id) ?? 0,
    }))

    const locationMap = new Map(locations.map((loc) => [loc.id, loc.name]))
    const productMap = new Map(products.map((product) => [product.id, product]))
    const auditFeed = movements.slice(0, 10).map((movement) => {
      const product = productMap.get(movement.productId)
      return {
        id: movement.id,
        reason: movement.reason,
        createdAt: movement.createdAt,
        sentence: buildAuditSentence(movement, {
          actorName: movement.actorName,
          sku: product?.sku ?? movement.productId,
          fromLocationName: movement.fromLocationId
            ? locationMap.get(movement.fromLocationId) ?? null
            : null,
          toLocationName: movement.toLocationId
            ? locationMap.get(movement.toLocationId) ?? null
            : null,
        }),
      }
    })

    return {
      kpis: {
        totalStock,
        lowStockCount,
        movementsToday,
      },
      stockDistribution,
      movementVelocity: topVelocity(movementVelocity, 5),
      auditFeed,
    }
  })
}
