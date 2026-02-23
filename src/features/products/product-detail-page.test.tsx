import { screen } from '@testing-library/react'
import { ProductDetailPage } from './product-detail-page'
import { renderPage } from '@/test/test-utils'

describe('ProductDetailPage', () => {
  it('shows sku detail and timeline', async () => {
    renderPage(<ProductDetailPage />, {
      initialPath: '/products/prod-101',
      routePath: '/products/:productId',
    })

    expect(await screen.findByText(/SKU-101/)).toBeInTheDocument()
    expect(screen.getByText('Timeline')).toBeInTheDocument()
  })
})
