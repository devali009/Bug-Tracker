<script setup>
import { computed } from 'vue'

import Dialog from 'primevue/dialog'
import MultiSelect from 'primevue/multiselect'
import Button from 'primevue/button'

import { getRoleLabel } from '../../utils/roles'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    users: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits([
    'update:visible',
    'assign'
])

const selectedUserIds = defineModel('selectedUserIds')

const userOptions = computed(() => {
    return props.users.map((user) => ({
        id: user.id,
        label: `${user.name} - ${getRoleLabel(user.user_type)}`
    }))
})

const assignMembers = () => {
    if (selectedUserIds.value.length === 0) {
        return
    }

    emit('assign')
}
</script>

<template>
    <Dialog
        :visible="visible"
        @update:visible="emit('update:visible', $event)"
        modal
        header="Assign Project Members"
        :style="{ width: '450px' }"
        class="members-dialog"
    >
        <div class="form-group">
            <label>Select Developers and QA Members</label>

            <p v-if="loading">
                Loading users...
            </p>

            <MultiSelect
                v-else
                v-model="selectedUserIds"
                :options="userOptions"
                optionLabel="label"
                optionValue="id"
                placeholder="Select Users"
                display="chip"
                class="project-input"
                :maxSelectedLabels="3"
            />

            <small v-if="!loading && users.length === 0">
                No developers or QA users found.
            </small>
        </div>

        <div class="dialog-actions">
            <Button
                label="Cancel"
                severity="secondary"
                outlined
                @click="emit('update:visible', false)"
            />

            <Button
                label="Assign Members"
                icon="pi pi-check"
                :disabled="loading || selectedUserIds.length === 0"
                @click="assignMembers"
            />
        </div>
    </Dialog>
</template>

<style scoped>
.form-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
}

.form-group label {
    font-size: 16px;
    font-weight: 500;
    color: #171717;
}

.project-input {
    width: 100%;
}

:deep(.members-dialog.p-dialog) {
    background: #ffffff;
    color: #171717;
    border: 1px solid #eeeeee;
    border-radius: 8px;
    box-shadow: 0 10px 35px rgba(0, 0, 0, 0.12);
}

:deep(.members-dialog .p-dialog-header) {
    background: #ffffff;
    color: #171717;
    padding: 28px 30px 20px;
    border-bottom: none;
}

:deep(.members-dialog .p-dialog-title) {
    color: #171717;
    font-size: 24px;
    font-weight: 600;
}

:deep(.members-dialog .p-dialog-content) {
    background: #ffffff;
    color: #171717;
    padding: 20px 30px 30px;
}

:deep(.members-dialog .p-dialog-header-close) {
    color: #555555;
}

:deep(.members-dialog .p-dialog-header-close:hover) {
    background: #f2f2f2;
}

:deep(.members-dialog .p-inputtext),
:deep(.members-dialog .p-multiselect) {
    width: 100%;
    min-height: 48px;
    padding: 12px 15px;
    color: #222222;
    background: #ffffff;
    border: 1px solid #e3e3e3;
    border-radius: 6px;
    box-shadow: none;
    font-size: 14px;
}

.dialog-actions {
    display: flex;
    gap: 16px;
    margin-top: 30px;
}

.dialog-actions button {
    flex: 1;
    min-height: 48px;
    border-radius: 6px;
    font-size: 15px;
}
</style>
