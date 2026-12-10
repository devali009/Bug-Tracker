import { ref, computed } from 'vue'

export default function useSearch(items, searchField = 'name') {
    const searchQuery = ref('')

    const filteredItems = computed(() => {
        return items.value.filter(item =>
            item[searchField]
                ?.toLowerCase()
                .includes(searchQuery.value.toLowerCase())
        )
    })

    return {
        searchQuery,
        filteredItems
    }
}
