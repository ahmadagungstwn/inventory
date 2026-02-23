import { screen } from '@testing-library/react'
import { DashboardPage } from './dashboard-page'
import { renderPage } from '@/test/test-utils'

describe('DashboardPage', () => {
  it('renders inventory pulse widgets', async () => {
    renderPage(<DashboardPage />)

    expect(await screen.findByText('Inventory Pulse')).toBeInTheDocument()
    expect(screen.getByText('Movement Velocity (Best Sellers)')).toBeInTheDocument()
    expect(screen.getByText('Audit Log')).toBeInTheDocument()
  })
})
