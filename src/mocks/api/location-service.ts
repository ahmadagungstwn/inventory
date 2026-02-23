import { getLocationsState } from '@/mocks/store'
import type { Location } from '@/types/domain'
import { withDelay } from './shared'

export async function getLocations(): Promise<Location[]> {
  return withDelay(() => getLocationsState())
}
