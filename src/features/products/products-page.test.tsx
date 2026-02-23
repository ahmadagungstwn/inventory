import { screen } from '@testing-library/react'
import { ProductsPage } from './products-page'
import { renderPage } from '@/test/test-utils'

describe('ProductsPage', () => {
  it('renders product list table', async () => {
    renderPage(<ProductsPage />)

    expect(await screen.findByText('Products')).toBeInTheDocument()
    expect(await screen.findByText('SKU-101')).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})
