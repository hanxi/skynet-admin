export function statusLabel(status?: string): string {
  if (status === 'CONNECTED') return '已连接'
  if (status === 'UNCONNECT') return '未连接'
  return '状态未知'
}

export function statusColor(status?: string) {
  if (status === 'CONNECTED') return 'success'
  if (status === 'UNCONNECT') return 'warning'
  return 'neutral'
}

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
})

export function formatTime(timestamp?: number) {
  return timestamp && Number.isFinite(timestamp) ? dateFormatter.format(timestamp * 1000) : '—'
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '操作失败，请重试'
}
