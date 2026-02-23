import {
  getInventoryState,
  getLocationsState,
  getProductsState,
  pushMovement,
  setInventoryItem,
} from '@/mocks/store'
import type {
  CreateMovementPayload,
  InventoryByLocation,
  StockMovement,
} from '@/types/domain'
import { MockApiError, withDelay } from './shared'

function getInventoryRecord(
  inventory: InventoryByLocation[],
  productId: string,
  locationId: string,
): InventoryByLocation {
  return (
    inventory.find(
      (row) => row.productId === productId && row.locationId === locationId,
    ) ?? {
      productId,
      locationId,
      quantity: 0,
    }
  )
}

function assertProductExists(productId: string): void {
  if (!getProductsState().some((row) => row.id === productId)) {
    throw new MockApiError({
      code: 'NOT_FOUND',
      message: 'Product not found.',
    })
  }
}

function assertLocationExists(locationId: string, fieldName: string): void {
  if (!getLocationsState().some((row) => row.id === locationId)) {
    throw new MockApiError({
      code: 'VALIDATION_ERROR',
      message: 'One or more locations are invalid.',
      fieldErrors: {
        [fieldName]: 'Invalid location selected.',
      },
    })
  }
}

function ensureEnoughStock(
  inventory: InventoryByLocation[],
  productId: string,
  locationId: string,
  requested: number,
): void {
  const source = getInventoryRecord(inventory, productId, locationId)
  if (source.quantity < requested) {
    throw new MockApiError({
      code: 'INSUFFICIENT_STOCK',
      message: 'Not enough stock in selected source location.',
      fieldErrors: {
        quantity: `Only ${source.quantity} unit(s) available in source location.`,
      },
    })
  }
}

function createMovementId(): string {
  return `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export async function createStockMovement(
  payload: CreateMovementPayload,
): Promise<StockMovement> {
  return withDelay(() => {
    assertProductExists(payload.productId)

    if (payload.quantity <= 0) {
      throw new MockApiError({
        code: 'VALIDATION_ERROR',
        message: 'Quantity must be greater than zero.',
        fieldErrors: {
          quantity: 'Quantity must be greater than zero.',
        },
      })
    }

    const inventory = getInventoryState()
    const movementBase = {
      id: createMovementId(),
      productId: payload.productId,
      quantity: payload.quantity,
      referenceNo: payload.referenceNo,
      actorName: 'Admin',
      createdAt: new Date().toISOString(),
    }

    if (payload.category === 'RESTOCK') {
      assertLocationExists(payload.toLocationId, 'toLocationId')

      const target = getInventoryRecord(
        inventory,
        payload.productId,
        payload.toLocationId,
      )
      setInventoryItem({
        ...target,
        quantity: target.quantity + payload.quantity,
      })

      const movement: StockMovement = {
        ...movementBase,
        fromLocationId: null,
        toLocationId: payload.toLocationId,
        reason: 'RESTOCK',
        supplier: payload.supplier,
      }
      pushMovement(movement)
      return movement
    }

    if (payload.category === 'TRANSFER') {
      assertLocationExists(payload.fromLocationId, 'fromLocationId')
      assertLocationExists(payload.toLocationId, 'toLocationId')
      if (payload.fromLocationId === payload.toLocationId) {
        throw new MockApiError({
          code: 'VALIDATION_ERROR',
          message: 'Source and destination must be different for transfer.',
          fieldErrors: {
            toLocationId: 'Choose a different destination location.',
          },
        })
      }

      ensureEnoughStock(
        inventory,
        payload.productId,
        payload.fromLocationId,
        payload.quantity,
      )
      const source = getInventoryRecord(
        inventory,
        payload.productId,
        payload.fromLocationId,
      )
      const target = getInventoryRecord(
        inventory,
        payload.productId,
        payload.toLocationId,
      )

      setInventoryItem({ ...source, quantity: source.quantity - payload.quantity })
      setInventoryItem({ ...target, quantity: target.quantity + payload.quantity })

      const movement: StockMovement = {
        ...movementBase,
        fromLocationId: payload.fromLocationId,
        toLocationId: payload.toLocationId,
        reason: 'TRANSFER',
      }
      pushMovement(movement)
      return movement
    }

    if (payload.category === 'OUTBOUND') {
      assertLocationExists(payload.fromLocationId, 'fromLocationId')
      ensureEnoughStock(
        inventory,
        payload.productId,
        payload.fromLocationId,
        payload.quantity,
      )

      const source = getInventoryRecord(
        inventory,
        payload.productId,
        payload.fromLocationId,
      )
      setInventoryItem({ ...source, quantity: source.quantity - payload.quantity })

      const movement: StockMovement = {
        ...movementBase,
        fromLocationId: payload.fromLocationId,
        toLocationId: null,
        reason: 'SALE',
        destination: payload.destination,
      }
      pushMovement(movement)
      return movement
    }

    assertLocationExists(payload.fromLocationId, 'fromLocationId')
    ensureEnoughStock(
      inventory,
      payload.productId,
      payload.fromLocationId,
      payload.quantity,
    )
    const source = getInventoryRecord(
      inventory,
      payload.productId,
      payload.fromLocationId,
    )
    setInventoryItem({ ...source, quantity: source.quantity - payload.quantity })

    const movement: StockMovement = {
      ...movementBase,
      fromLocationId: payload.fromLocationId,
      toLocationId: null,
      reason: payload.reason,
      note: payload.note,
    }
    pushMovement(movement)
    return movement
  })
}
