import { formatCompactDate } from '@/lib/formatters'
import {
  getInventoryState,
  getLocationsState,
  getMovementsState,
  getProductsState,
} from '@/mocks/store'
import type {
  ProductDetail,
  ProductListItem,
  ProductQuery,
  ProductTimelineItem,
} from '@/types/domain'
import { MockApiError, withDelay } from './shared'

function getProductTotals(productId: string): number {
  return getInventoryState()
    .filter((row) => row.productId === productId)
    .reduce((sum, row) => sum + row.quantity, 0)
}

function getPrimaryLocationName(productId: string): string {
  const locationsById = new Map(getLocationsState().map((loc) => [loc.id, loc.name]))
  const stock = getInventoryState().filter((row) => row.productId === productId)
  if (stock.length === 0) return 'N/A'

  const primary = [...stock].sort((a, b) => b.quantity - a.quantity)[0]
  return locationsById.get(primary.locationId) ?? 'N/A'
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductListItem[]> {
  return withDelay(() => {
    const text = query.search?.trim().toLowerCase()
    return getProductsState()
      .map((product) => {
        const totalQuantity = getProductTotals(product.id)
        return {
          ...product,
          totalQuantity,
          primaryLocationName: getPrimaryLocationName(product.id),
          stockStatus: totalQuantity <= product.reorderLevel ? 'LOW' : 'OK',
        } satisfies ProductListItem
      })
      .filter((row) => {
        if (!text) return true
        return (
          row.name.toLowerCase().includes(text) || row.sku.toLowerCase().includes(text)
        )
      })
      .sort((a, b) => a.sku.localeCompare(b.sku))
  })
}

export async function getProductDetail(productId: string): Promise<ProductDetail> {
  return withDelay(() => {
    const product = getProductsState().find((row) => row.id === productId)
    if (!product) {
      throw new MockApiError({
        code: 'NOT_FOUND',
        message: 'Product not found.',
      })
    }

    const locationMap = new Map(getLocationsState().map((loc) => [loc.id, loc.name]))
    const locations = getInventoryState()
      .filter((row) => row.productId === productId)
      .map((row) => ({
        locationId: row.locationId,
        locationName: locationMap.get(row.locationId) ?? 'Unknown',
        quantity: row.quantity,
      }))
      .sort((a, b) => b.quantity - a.quantity)

    return {
      product,
      totalQuantity: locations.reduce((sum, row) => sum + row.quantity, 0),
      locations,
    }
  })
}

export async function getProductTimeline(
  productId: string,
): Promise<ProductTimelineItem[]> {
  return withDelay(() => {
    const product = getProductsState().find((row) => row.id === productId)
    if (!product) {
      throw new MockApiError({
        code: 'NOT_FOUND',
        message: 'Product not found.',
      })
    }

    const locationsById = new Map(getLocationsState().map((row) => [row.id, row.name]))
    const movements = getMovementsState().filter((row) => row.productId === productId)

    return movements
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .map((movement) => {
        const fromName = movement.fromLocationId
          ? locationsById.get(movement.fromLocationId) ?? 'Unknown'
          : null
        const toName = movement.toLocationId
          ? locationsById.get(movement.toLocationId) ?? 'Unknown'
          : null

        let description = 'Stock moved'
        let signedQuantity = -movement.quantity

        if (movement.reason === 'TRANSFER') {
          description = `Moved ${movement.quantity} units (${fromName ?? 'N/A'} -> ${toName ?? 'N/A'})`
          signedQuantity = movement.quantity
        } else if (
          movement.reason === 'RESTOCK' ||
          movement.reason === 'RETURN'
        ) {
          description = `+${movement.quantity} units (${movement.reason.toLowerCase()})`
          signedQuantity = movement.quantity
        } else if (movement.reason === 'SALE') {
          description = `-${movement.quantity} units sold (${movement.referenceNo})`
        } else if (movement.reason === 'DAMAGE') {
          description = `-${movement.quantity} units adjusted (${movement.note ?? 'damage/loss'})`
        }

        return {
          id: movement.id,
          dateLabel: formatCompactDate(movement.createdAt),
          description,
          signedQuantity,
          reason: movement.reason,
          referenceNo: movement.referenceNo,
        } satisfies ProductTimelineItem
      })
  })
}
