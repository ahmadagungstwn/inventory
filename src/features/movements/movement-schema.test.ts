import { movementFormSchema, toCreateMovementPayload } from './movement-schema'

describe('movement schema', () => {
  it('requires supplier for restock', () => {
    const parsed = movementFormSchema.safeParse({
      category: 'RESTOCK',
      productId: 'prod-101',
      quantity: 10,
      toLocationId: 'loc-warehouse',
      referenceNo: 'PO-1',
      supplier: '',
    })

    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.message).toContain('Supplier')
    }
  })

  it('converts outbound form values into payload', () => {
    const payload = toCreateMovementPayload({
      category: 'OUTBOUND',
      productId: 'prod-101',
      quantity: 8,
      fromLocationId: 'loc-warehouse',
      destination: 'Acme Construction',
      referenceNo: 'INV-1',
      toLocationId: '',
      supplier: '',
      adjustmentReason: undefined,
      note: '',
    })

    expect(payload).toEqual({
      category: 'OUTBOUND',
      productId: 'prod-101',
      quantity: 8,
      fromLocationId: 'loc-warehouse',
      destination: 'Acme Construction',
      referenceNo: 'INV-1',
    })
  })
})
