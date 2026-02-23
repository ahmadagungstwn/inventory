import { topVelocity } from '@/lib/stock'

describe('stock helpers', () => {
  it('returns top velocity rows sorted by sold units', () => {
    const result = topVelocity(
      [
        { productId: '1', sku: 'A', productName: 'A', soldUnits: 10 },
        { productId: '2', sku: 'B', productName: 'B', soldUnits: 90 },
        { productId: '3', sku: 'C', productName: 'C', soldUnits: 44 },
      ],
      2,
    )

    expect(result).toEqual([
      { productId: '2', sku: 'B', productName: 'B', soldUnits: 90 },
      { productId: '3', sku: 'C', productName: 'C', soldUnits: 44 },
    ])
  })
})
