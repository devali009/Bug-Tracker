import { onScopeDispose, ref, watch } from 'vue'

// Follows a search input ref, but only updates once typing has paused.
// Clearing the input applies immediately.
export default function useDebouncedSearch(source, delay = 400) {
    const debounced = ref(source.value.trim())

    let timer

    watch(source, (value) => {
        clearTimeout(timer)

        const search = (value || '').trim()

        if (!search) {
            debounced.value = ''
            return
        }

        timer = setTimeout(() => {
            debounced.value = search
        }, delay)
    })

    onScopeDispose(() => clearTimeout(timer))

    return debounced
}
