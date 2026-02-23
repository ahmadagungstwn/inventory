import type { ServiceError } from '@/types/domain'

export class MockApiError extends Error implements ServiceError {
  code: ServiceError['code']
  fieldErrors?: Record<string, string>

  constructor(input: ServiceError) {
    super(input.message)
    this.name = 'MockApiError'
    this.code = input.code
    this.fieldErrors = input.fieldErrors
  }
}

export async function withDelay<T>(fn: () => T): Promise<T> {
  const isTest = import.meta.env.MODE === 'test'
  if (!isTest) {
    await new Promise((resolve) => setTimeout(resolve, 220))
  }
  return fn()
}

export function startOfToday(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}
