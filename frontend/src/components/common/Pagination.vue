<script setup>
defineProps({
    pagination: {
        type: Object,
        required: true
    },
    variant: {
        type: String,
        default: 'default'
    },
    itemCount: {
        type: Number,
        default: 0
    }
})

const emit = defineEmits(['change-page'])

const changePage = (page) => {
    emit('change-page', page)
}
</script>

<template>
    <footer
        v-if="variant === 'default' && pagination.totalRecords > 0"
        class="pagination-section"
    >
        <span class="pagination-info">
            Showing
            {{ (pagination.currentPage - 1) * pagination.limit + 1 }}
            to
            {{ Math.min(
                pagination.currentPage * pagination.limit,
                pagination.totalRecords
            ) }}
            of {{ pagination.totalRecords }} entries
        </span>

        <div class="pagination-controls">
            <span class="display-label">Display</span>

            <span class="display-limit">
                {{ pagination.limit }}
            </span>

            <button
                class="pagination-button"
                :disabled="!pagination.hasPreviousPage"
                @click="changePage(pagination.currentPage - 1)"
            >
                <i class="pi pi-angle-left"></i>
            </button>

            <button
                v-for="page in pagination.totalPages"
                :key="page"
                class="pagination-button page-number"
                :class="{ active: page === pagination.currentPage }"
                @click="changePage(page)"
            >
                {{ page }}
            </button>

            <button
                class="pagination-button"
                :disabled="!pagination.hasNextPage"
                @click="changePage(pagination.currentPage + 1)"
            >
                <i class="pi pi-angle-right"></i>
            </button>
        </div>
    </footer>

    <footer
        v-else-if="variant === 'project' && pagination.totalPages > 1"
        class="project-pagination"
    >
        <span class="project-pagination-info">
            Showing {{ itemCount }} of
            {{ pagination.totalRecords }} tickets
        </span>

        <div class="project-pagination-controls">

            <span>
                Page {{ pagination.currentPage }} of
                {{ pagination.totalPages }}
            </span>

            <button
                :disabled="!pagination.hasPreviousPage"
                @click="changePage(pagination.currentPage - 1)"
            >
                <i class="pi pi-chevron-left"></i>
            </button>

            <button
                :disabled="!pagination.hasNextPage"
                @click="changePage(pagination.currentPage + 1)"
            >
                <i class="pi pi-chevron-right"></i>
            </button>

        </div>
    </footer>
</template>

<style scoped>

.pagination-section {
    margin-top: auto;
    padding: 25px 0 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
}

.pagination-info {
    color: #777777;
    font-size: 12px;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 9px;
}

.display-label {
    font-size: 12px;
    color: #777777;
}

.display-limit {
    border: 1px solid #dddddd;
    border-radius: 4px;
    padding: 6px 10px;
    font-size: 12px;
}

.pagination-button {
    min-width: 29px;
    height: 29px;
    border: none;
    border-radius: 3px;
    background: #eeeeee;
    color: #555555;
    cursor: pointer;
    font-size: 12px;
}

.pagination-button.active {
    background: #0785ed;
    color: white;
}

.pagination-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}



.project-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-top: 30px;
    color: #858990;
    font-size: 13px;
}

.project-pagination-controls {
    display: flex;
    align-items: center;
    gap: 15px;
}

.project-pagination-controls button {
    width: 30px;
    height: 30px;
    border: none;
    background: transparent;
    color: #555b62;
    cursor: pointer;
}

.project-pagination-controls button:disabled {
    color: #c4c8cc;
    cursor: not-allowed;
}
</style>
