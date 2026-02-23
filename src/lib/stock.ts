import type { InventoryByLocation, ProductVelocityRow } from '@/types/domain'

export function sumInventory(items: InventoryByLocation[]): number {
  return items.reduce((total, item) => total + item.quantity, 0)
}

export function topVelocity(
  rows: ProductVelocityRow[],
  max = 5,
): ProductVelocityRow[] {
  return [...rows].sort((a, b) => b.soldUnits - a.soldUnits).slice(0, max)
}
