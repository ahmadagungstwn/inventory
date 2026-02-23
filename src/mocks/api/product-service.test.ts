import { getProductTimeline } from './product-service'

describe('product service', () => {
  it('returns timeline entries for known product', async () => {
    const timeline = await getProductTimeline('prod-101')

    expect(timeline.length).toBeGreaterThan(0)
    expect(timeline[0]?.referenceNo).toBeTruthy()
  })
})
