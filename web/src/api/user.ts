import { listValues, request } from './client'
import type { LuaList } from './client'

export interface UserProfile {
  name?: string
  username?: string
  avatar?: string
}

export interface UserRecord extends UserProfile {
  username: string
  createtime?: number
}

export async function getProfile() {
  const { data } = await request<UserProfile | null>('/user/info')
  return data
}

export async function login(username: string, password: string) {
  const { data } = await request<{ token: string }>('/user/login', { body: { username, password } })
  return data.token
}

export function logout() {
  return request('/user/logout', { body: {} })
}

export async function getUsers() {
  const { data } = await request<{ users: LuaList<UserRecord> }>('/user/list')
  return listValues(data.users)
}

export function addUser(username: string, name: string, password: string) {
  return request('/user/add', { body: { username, name, password } })
}

export function deleteUser(username: string) {
  return request('/user/del', { body: { username } })
}

export function setPassword(password: string) {
  return request('/user/setpassword', { body: { password } })
}
