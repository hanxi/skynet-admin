import { onMounted, ref, shallowRef } from 'vue'
import { errorMessage } from './presentation'

export function useCollection<T>(fetchItems: () => Promise<T[]>) {
  const items = shallowRef<T[]>([])
  const loading = ref(true)
  const error = ref('')
  let pending: Promise<void> | undefined

  function refresh(afterMutation = false): Promise<void> {
    if (pending) return afterMutation ? pending.then(() => refresh()) : pending
    loading.value = true
    error.value = ''
    pending = fetchItems().then(result => {
      items.value = result
    }).catch(failure => {
      error.value = errorMessage(failure)
    }).finally(() => {
      loading.value = false
      pending = undefined
    })
    return pending
  }

  onMounted(refresh)
  return { items, loading, error, refresh }
}
