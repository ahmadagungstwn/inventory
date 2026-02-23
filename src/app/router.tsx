import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/shared/app-shell'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { MovementPage } from '@/features/movements/movement-page'
import { NotFoundPage } from '@/features/not-found/not-found-page'
import { ProductDetailPage } from '@/features/products/product-detail-page'
import { ProductsPage } from '@/features/products/products-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/:productId', element: <ProductDetailPage /> },
      { path: 'movements/new', element: <MovementPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
