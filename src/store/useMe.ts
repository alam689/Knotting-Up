import { useAuth } from '../context/AuthContext'
import type { AppData, Profile, Settings } from '../types'
import { settingsOf, useData } from './store'

/**
 * The logged-in member's profile plus the store snapshot. Only use inside
 * pages wrapped by <AppLayout>, which guarantees the profile exists.
 */
export function useMe(): { me: Profile; data: AppData; settings: Settings } {
  const { user } = useAuth()
  const data = useData()
  const me = user ? data.profiles[user.id] : undefined
  if (!me) throw new Error('useMe() used outside the member area')
  return { me, data, settings: settingsOf(data, me.id) }
}
