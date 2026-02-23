export const queryKeys = {
  dashboardSummary: ['dashboard', 'summary'] as const,
  products: (search?: string) => ['products', search ?? 'all'] as const,
  productDetail: (productId: string) => ['products', productId, 'detail'] as const,
  productTimeline: (productId: string) =>
    ['products', productId, 'timeline'] as const,
  locations: ['locations'] as const,
}
