import { buildAuditSentence, formatReason } from '@/lib/formatters'
import type { StockMovement } from '@/types/domain'

describe('formatters', () => {
  it('formats movement reason labels', () => {
    expect(formatReason('RESTOCK')).toBe('Restock')
    expect(formatReason('SALE')).toBe('Sale')
  })

  it('builds transfer audit sentence', () => {
    const movement: StockMovement = {
      id: 'm1',
      productId: 'p1',
      fromLocationId: 'a',
      toLocationId: 'b',
      quantity: 50,
      reason: 'TRANSFER',
      referenceNo: 'TRF-100',
      actorName: 'Admin',
      createdAt: '2026-02-23T10:00:00.000Z',
    }

    const sentence = buildAuditSentence(movement, {
      actorName: 'Admin',
      sku: 'SKU-101',
      fromLocationName: 'Warehouse',
      toLocationName: 'Row B',
    })

    expect(sentence).toContain('Admin moved 50x SKU-101 from Warehouse to Row B.')
  })
})
