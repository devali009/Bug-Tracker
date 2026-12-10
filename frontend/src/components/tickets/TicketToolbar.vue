<script setup>
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'

defineProps({
    searchQuery: {
        type: String,
        required: true
    },
    selectedStatus: {
        type: String,
        required: true
    },
    viewMode: {
        type: String,
        required: true
    },
    statuses: {
        type: Array,
        required: true
    }
})

const emit = defineEmits([
    'update:searchQuery',
    'update:selectedStatus',
    'update:viewMode'
])
</script>

<template>
    <section class="ticket-toolbar">

        <div class="ticket-search">
            <i class="pi pi-search"></i>

            <InputText
                :model-value="searchQuery"
                placeholder="Search"
                @update:model-value="emit('update:searchQuery', $event)"
            />
        </div>

        <div class="toolbar-right">

            <select
                :value="selectedStatus"
                class="status-filter"
                @change="emit('update:selectedStatus', $event.target.value)"
            >
                <option
                    v-for="status in statuses"
                    :key="status.value"
                    :value="status.value"
                >
                    {{ status.label }}
                </option>
            </select>

            <div class="view-toggle">

                <Button
                    icon="pi pi-th-large"
                    aria-label="Grid view"
                    :class="{ selected: viewMode === 'grid' }"
                    @click="emit('update:viewMode', 'grid')"
                />

                <Button
                    icon="pi pi-list"
                    aria-label="List view"
                    :class="{ selected: viewMode === 'list' }"
                    @click="emit('update:viewMode', 'list')"
                />

            </div>

        </div>

    </section>
</template>

<style scoped>
.ticket-toolbar {
    min-height: 65px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding: 10px 0;
    margin-bottom: 18px;
    border-top: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
}

.ticket-search {
    width: 218px;
    height: 38px;
    position: relative;
}

.ticket-search i {
    position: absolute;
    left: 12px;
    top: 12px;
    z-index: 1;
    color: #a3a8ad;
    font-size: 13px;
}

.ticket-search :deep(.p-inputtext) {
    width: 100%;
    height: 38px;
    padding: 8px 12px 8px 36px;
    border: 1px solid #dedede;
    border-radius: 6px;
    background: #ffffff;
    color: #292e33;
    font-size: 13px;
    box-shadow: none;
}

.ticket-search :deep(.p-inputtext::placeholder) {
    color: #a3a8ad;
}

.toolbar-right {
    display: flex;
    align-items: center;
    gap: 20px;
}

.status-filter {
    min-width: 125px;
    border: none;
    outline: none;
    background: #ffffff;
    color: #42464b;
    font-size: 13px;
    cursor: pointer;
}

.view-toggle {
    display: flex;
    align-items: center;
    gap: 5px;
}

.view-toggle :deep(.p-button) {
    width: 32px;
    height: 32px;
    padding: 0;
    background: #ffffff;
    border: 1px solid #dedede;
    color: #92999f;
    border-radius: 5px;
    box-shadow: none;
}

.view-toggle :deep(.p-button.selected) {
    color: #0785ed;
    background: #f3f8ff;
}
</style>
