import { getDashboardSummary } from './dashboard-service'

describe('dashboard service', () => {
  it('returns stock distribution and velocity data', async () => {
    const summary = await getDashboardSummary()

    expect(summary.kpis.totalStock).toBeGreaterThan(0)
    expect(summary.stockDistribution.length).toBeGreaterThan(0)
    expect(summary.movementVelocity.length).toBeGreaterThan(0)
    expect(summary.auditFeed[0]?.sentence).toMatch(/Admin/)
  })
})
