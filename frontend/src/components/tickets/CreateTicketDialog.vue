<script setup>
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'

defineProps({
    visible: {
        type: Boolean,
        required: true
    },
    ticketForm: {
        type: Object,
        required: true
    },
    developers: {
        type: Array,
        required: true
    },
    qas: {
        type: Array,
        required: true
    },
    availableStatuses: {
        type: Array,
        required: true
    },
    ticketError: {
        type: String,
        default: ''
    },
    creating: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits([
    'update:visible',
    'create',
    'screenshot-change'
])

const getStatusLabel = (status) => {
    const labels = {
        new: 'Pending',
        started: 'In progress',
        completed: 'Closed',
        resolved: 'Closed'
    }

    return labels[status] || status
}
</script>

<template>
    <Dialog
        :visible="visible"
        @update:visible="emit('update:visible', $event)"
        modal
        header="Add new ticket"
        :style="{ width: '600px' }"
        :breakpoints="{ '640px': '95vw' }"
        class="create-ticket-dialog"
    >
        <form @submit.prevent="emit('create')">

            <div class="form-group">
                <label>Ticket Title</label>

                <InputText
                    v-model="ticketForm.title"
                    placeholder="Enter ticket title"
                    class="full-width"
                    required
                />
            </div>

            <div class="form-group">
                <label>Short Details</label>

                <Textarea
                    v-model="ticketForm.description"
                    placeholder="Enter details here"
                    rows="3"
                    class="full-width"
                />
            </div>

            <div class="form-row">

                <div class="form-group">
                    <label>Ticket Type</label>

                    <select
                        v-model="ticketForm.type"
                        class="form-input"
                    >
                        <option value="bug">Bug</option>
                        <option value="feature">Feature</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Status</label>

                    <select
                        v-model="ticketForm.status"
                        class="form-input"
                    >
                        <option
                            v-for="status in availableStatuses"
                            :key="status"
                            :value="status"
                        >
                            {{ getStatusLabel(status) }}
                        </option>
                    </select>
                </div>

            </div>

            <div class="form-group">
                <label>Due Date</label>

                <input
                    v-model="ticketForm.deadline"
                    type="date"
                    class="form-input"
                />
            </div>

            <div class="form-group">
                <label>Assign Developer</label>

                <select
                    v-model="ticketForm.assigned_to"
                    class="form-input"
                    required
                >
                    <option value="" disabled>
                        Select Developer
                    </option>

                    <option
                        v-for="developer in developers"
                        :key="developer.id"
                        :value="developer.id"
                    >
                        {{ developer.name }}
                    </option>
                </select>
            </div>

            <div class="form-group">
                <label>Assign QA</label>

                <select
                    v-model="ticketForm.assigned_qa"
                    class="form-input"
                >
                    <option value="" disabled>
                        Select QA
                    </option>

                    <option
                        v-for="qa in qas"
                        :key="qa.id"
                        :value="qa.id"
                    >
                        {{ qa.name }}
                    </option>
                </select>
            </div>

            <div class="form-group">
                <label>Screenshot (Optional)</label>

                <input
                    type="file"
                    accept=".png,.gif,image/png,image/gif"
                    @change="emit('screenshot-change', $event)"
                />
            </div>

            <p v-if="ticketError" class="error-message">
                {{ ticketError }}
            </p>

            <div class="dialog-actions">

                <Button
                    label="Cancel"
                    severity="secondary"
                    type="button"
                    @click="emit('update:visible', false)"
                />

                <Button
                    label="Add"
                    icon="pi pi-check"
                    type="submit"
                    class="primary-button"
                    :loading="creating"
                />

            </div>

        </form>
    </Dialog>
</template>

<style scoped>
.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
}

.form-group label {
    color: #252a30;
    font-size: 14px;
    font-weight: 500;
}

.full-width {
    width: 100%;
}

.form-group :deep(.p-inputtext),
.form-group :deep(.p-textarea),
.form-input {
    width: 100%;
    min-height: 43px;
    padding: 10px 13px;
    border: 1px solid #e1e4e8;
    border-radius: 5px;
    background: #ffffff;
    color: #292e33;
    font-size: 14px;
    box-shadow: none;
}

.form-group :deep(.p-inputtext::placeholder),
.form-group :deep(.p-textarea::placeholder) {
    color: #a1a6ab;
}

.form-group :deep(.p-inputtext:focus),
.form-group :deep(.p-textarea:focus),
.form-input:focus {
    border-color: #0785ed;
    outline: none;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
}

.dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 25px;
}

.primary-button {
    background: #087ff0 !important;
    border: 1px solid #087ff0 !important;
    color: #ffffff !important;
    border-radius: 6px !important;
    padding: 10px 18px !important;
    font-size: 13px !important;
}

.primary-button:hover {
    background: #006bd1 !important;
}

/* Dialog styling */

:global(.p-dialog.create-ticket-dialog) {
    background: #ffffff !important;
    color: #292e33 !important;
    border: 1px solid #e6e8eb !important;
    border-radius: 8px !important;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.14) !important;
}

:global(.p-dialog .p-dialog-header) {
    padding: 24px 28px !important;
    background: #ffffff !important;
    color: #17191c !important;
    border-bottom: 1px solid #eeeeee !important;
}

:global(.p-dialog .p-dialog-title) {
    color: #17191c !important;
    font-size: 22px !important;
    font-weight: 600 !important;
}

:global(.p-dialog .p-dialog-content) {
    padding: 25px 28px !important;
    background: #ffffff !important;
    color: #292e33 !important;
}

:global(.p-dialog .p-dialog-footer) {
    background: #ffffff !important;
    border-top: 1px solid #eeeeee !important;
}

:global(.p-dialog .p-dialog-header-actions button) {
    color: #555b62 !important;
}

:global(.p-dialog .p-dialog-header-actions button:hover) {
    background: #f1f3f5 !important;
}

.error-message {
    padding: 10px 14px;
    margin-bottom: 15px;
    border-radius: 5px;
    background: #fff0f1;
    color: #d74758;
    font-size: 13px;
}
</style>
