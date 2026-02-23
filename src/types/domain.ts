export type LocationKind = 'WAREHOUSE' | 'SHOWROOM' | 'STORAGE' | 'OTHER'

export interface Location {
  id: string
  name: string
  kind: LocationKind
}

export interface Product {
  id: string
  sku: string
  name: string
  unit: string
  reorderLevel: number
  isActive: boolean
}

export interface InventoryByLocation {
  productId: string
  locationId: string
  quantity: number
}

export type MovementReason =
  | 'SALE'
  | 'TRANSFER'
  | 'RESTOCK'
  | 'DAMAGE'
  | 'RETURN'

export interface StockMovement {
  id: string
  productId: string
  fromLocationId: string | null
  toLocationId: string | null
  quantity: number
  reason: MovementReason
  referenceNo: string
  note?: string
  supplier?: string
  destination?: string
  actorName: string
  createdAt: string
}

export interface ProductListItem extends Product {
  totalQuantity: number
  primaryLocationName: string
  stockStatus: 'LOW' | 'OK'
}

export interface LocationStock {
  locationId: string
  locationName: string
  quantity: number
}

export interface ProductDetail {
  product: Product
  totalQuantity: number
  locations: LocationStock[]
}

export interface ProductTimelineItem {
  id: string
  dateLabel: string
  description: string
  signedQuantity: number
  reason: MovementReason
  referenceNo: string
}

export interface DashboardKpis {
  totalStock: number
  lowStockCount: number
  movementsToday: number
}

export interface StockDistributionRow {
  locationId: string
  locationName: string
  quantity: number
  percentage: number
}

export interface ProductVelocityRow {
  productId: string
  sku: string
  productName: string
  soldUnits: number
}

export interface AuditFeedItem {
  id: string
  sentence: string
  reason: MovementReason
  createdAt: string
}

export interface DashboardSummary {
  kpis: DashboardKpis
  stockDistribution: StockDistributionRow[]
  movementVelocity: ProductVelocityRow[]
  auditFeed: AuditFeedItem[]
}

export type TransactionCategory =
  | 'RESTOCK'
  | 'TRANSFER'
  | 'OUTBOUND'
  | 'ADJUSTMENT'

export interface RestockRequest {
  category: 'RESTOCK'
  productId: string
  quantity: number
  toLocationId: string
  supplier: string
  referenceNo: string
}

export interface TransferRequest {
  category: 'TRANSFER'
  productId: string
  quantity: number
  fromLocationId: string
  toLocationId: string
  referenceNo: string
}

export interface OutboundRequest {
  category: 'OUTBOUND'
  productId: string
  quantity: number
  fromLocationId: string
  destination: string
  referenceNo: string
}

export interface AdjustmentRequest {
  category: 'ADJUSTMENT'
  productId: string
  quantity: number
  fromLocationId: string
  reason: 'DAMAGE' | 'RETURN'
  note: string
  referenceNo: string
}

export type CreateMovementPayload =
  | RestockRequest
  | TransferRequest
  | OutboundRequest
  | AdjustmentRequest

export interface ServiceError {
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'INSUFFICIENT_STOCK'
  message: string
  fieldErrors?: Record<string, string>
}

export interface ProductQuery {
  search?: string
}
