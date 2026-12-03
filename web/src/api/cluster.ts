import { listValues, request } from './client'
import type { LuaList } from './client'

export interface NodeRecord {
  name: string
  addr: string
  createtime?: number
  updatetime?: number
  st?: string
  sttime?: number
}

export interface ServiceRecord {
  addr: string
  service?: string
  mem?: string
  cpu?: number
  message?: number
  mqlen?: number
  task?: number
}

export async function getNodes() {
  const { data } = await request<{ nodes: LuaList<NodeRecord> }>('/cluster/list')
  return listValues(data.nodes)
}

export async function getNodeNames() {
  const { data } = await request<{ nodenames: LuaList<string> }>('/cluster/nodenames')
  return listValues(data.nodenames)
}

export async function getServices(name: string, signal: AbortSignal) {
  const { data } = await request<LuaList<ServiceRecord>>('/cluster/detail/' + encodeURIComponent(name), { signal })
  return listValues(data)
}

export function addNode(name: string, addr: string) {
  return request('/cluster/add', { body: { name, addr } })
}

export function updateNode(name: string, addr: string) {
  return request('/cluster/update', { body: { name, addr } })
}

export function deleteNode(name: string) {
  return request('/cluster/del', { body: { name } })
}

export function reloadNodes() {
  return request('/cluster/reload', { body: {} })
}
