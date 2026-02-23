import type { MovementReason, StockMovement } from '@/types/domain'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: '2-digit',
})

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatCompactDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value))
}

export function formatReason(reason: MovementReason): string {
  switch (reason) {
    case 'SALE':
      return 'Sale'
    case 'TRANSFER':
      return 'Transfer'
    case 'RESTOCK':
      return 'Restock'
    case 'DAMAGE':
      return 'Damage'
    case 'RETURN':
      return 'Return'
    default:
      return reason
  }
}

export function buildAuditSentence(
  movement: StockMovement,
  ctx: {
    actorName: string
    sku: string
    fromLocationName: string | null
    toLocationName: string | null
  },
): string {
  const actor = ctx.actorName
  const qty = `${movement.quantity}x ${ctx.sku}`

  if (movement.reason === 'TRANSFER') {
    return `${actor} moved ${qty} from ${ctx.fromLocationName ?? 'N/A'} to ${ctx.toLocationName ?? 'N/A'}.`
  }

  if (movement.reason === 'RESTOCK' || movement.reason === 'RETURN') {
    return `${actor} added ${qty} to ${ctx.toLocationName ?? 'inventory'}.`
  }

  return `${actor} removed ${qty} from ${ctx.fromLocationName ?? 'inventory'}.`
}
