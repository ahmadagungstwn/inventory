import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MovementPage } from './movement-page'
import { renderPage } from '@/test/test-utils'

describe('MovementPage', () => {
  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    renderPage(<MovementPage />, {
      initialPath: '/movements/new',
      routePath: '/movements/new',
    })

    expect(await screen.findByText('Smart Stock Adjustment')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Record Movement' }))

    expect(await screen.findByText('Select a product.')).toBeInTheDocument()
    expect(screen.getByText('Reference is required.')).toBeInTheDocument()
  })
})
