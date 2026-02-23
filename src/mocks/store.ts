import type {
  InventoryByLocation,
  Location,
  Product,
  StockMovement,
} from '@/types/domain'
import { seedInventory, seedLocations, seedMovements, seedProducts } from './data'

interface MockState {
  locations: Location[]
  products: Product[]
  inventory: InventoryByLocation[]
  movements: StockMovement[]
}

const state: MockState = {
  locations: structuredClone(seedLocations),
  products: structuredClone(seedProducts),
  inventory: structuredClone(seedInventory),
  movements: structuredClone(seedMovements),
}

function clone<T>(value: T): T {
  return structuredClone(value)
}

export function getLocationsState(): Location[] {
  return clone(state.locations)
}

export function getProductsState(): Product[] {
  return clone(state.products)
}

export function getInventoryState(): InventoryByLocation[] {
  return clone(state.inventory)
}

export function getMovementsState(): StockMovement[] {
  return clone(state.movements)
}

export function pushMovement(movement: StockMovement): void {
  state.movements = [movement, ...state.movements]
}

export function setInventoryItem(item: InventoryByLocation): void {
  const index = state.inventory.findIndex(
    (record) =>
      record.productId === item.productId && record.locationId === item.locationId,
  )

  if (index === -1) {
    state.inventory.push(item)
    return
  }

  state.inventory[index] = item
}
