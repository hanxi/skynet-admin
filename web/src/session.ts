import { shallowRef } from 'vue'
import { clearToken, getToken, setToken } from './api/client'
import { getProfile, login, logout } from './api/user'
import type { UserProfile } from './api/user'

export const profile = shallowRef<UserProfile | null>(null)
export const sessionMessage = shallowRef('')

export function clearSession() {
  clearToken()
  profile.value = null
}

export async function restoreSession() {
  const token = getToken()
  if (!token) return false
  if (profile.value) return true
  const user = await getProfile()
  if (token !== getToken()) return false
  if (!user) {
    clearSession()
    return false
  }
  profile.value = user
  return true
}

export async function signIn(username: string, password: string) {
  setToken(await login(username, password))
  if (!await restoreSession()) throw new Error('无法验证登录状态，请重试')
  sessionMessage.value = ''
}

export async function signOut() {
  await logout()
  clearSession()
}
