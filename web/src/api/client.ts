export const tokenCookie = 'vue_admin_template_token'

export type LuaList<T> = T[] | Record<string, T> | null

export function listValues<T>(value: LuaList<T> | undefined): T[] {
  return Array.isArray(value) ? value : Object.values(value ?? {})
}

export function getToken(): string | undefined {
  const entry = document.cookie.split('; ').find(value => value.startsWith(tokenCookie + '='))
  if (!entry) return
  try {
    return decodeURIComponent(entry.slice(tokenCookie.length + 1))
  } catch {
    return undefined
  }
}

export function setToken(token: string) {
  document.cookie = tokenCookie + '=' + encodeURIComponent(token) + '; Path=/; SameSite=Lax'
}

export function clearToken() {
  document.cookie = tokenCookie + '=; Path=/; Max-Age=0; SameSite=Lax'
}

interface ApiResponse<T> {
  code: string
  msg?: string
  data: T
}

export class ApiError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message)
  }
}

let sessionExpired: () => void = () => {}

export function onSessionExpired(handler: () => void) {
  sessionExpired = handler
}

export async function request<T = undefined>(
  path: string,
  options: { body?: Record<string, string>, signal?: AbortSignal } = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers({ Accept: 'application/json' })
  const token = getToken()
  if (token && path !== '/user/login') headers.set('X-Token', token)
  if (options.body) headers.set('Content-Type', 'application/json')

  const controller = new AbortController()
  const abort = () => controller.abort()
  if (options.signal?.aborted) abort()
  options.signal?.addEventListener('abort', abort, { once: true })
  const timeout = window.setTimeout(abort, 5000)

  try {
    const response = await fetch(path, {
      method: options.body ? 'POST' : 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      credentials: 'same-origin',
      signal: controller.signal
    })
    if (response.status === 401 && token && token === getToken()) sessionExpired()
    if (!response.ok) throw new ApiError('HTTP_ERROR', '请求失败（HTTP ' + response.status + '）')
    const result: ApiResponse<T> = await response.json()
    if (result.code !== 'OK') {
      if (result.code === 'UN_LOGIN' && token && token === getToken()) sessionExpired()
      const message = result.code === 'LOGIN_FAILED'
        ? '用户名或密码错误'
        : result.msg || (typeof result.data === 'string' ? result.data : '操作失败')
      throw new ApiError(result.code, message)
    }
    return result
  } catch (error) {
    if (options.signal?.aborted || error instanceof ApiError) throw error
    if (controller.signal.aborted) throw new ApiError('TIMEOUT', '请求超时，请重试')
    throw new ApiError('NETWORK_ERROR', '无法获取服务器响应，请重试')
  } finally {
    window.clearTimeout(timeout)
    options.signal?.removeEventListener('abort', abort)
  }
}
