<script setup>
import Card from 'primevue/card'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'

defineProps({
    editForm: {
        type: Object,
        required: true
    },
    developers: {
        type: Array,
        default: () => []
    },
    qaMembers: {
        type: Array,
        default: () => []
    },
    availableStatuses: {
        type: Array,
        default: () => []
    },
    isManager: Boolean,
    isDeveloper: Boolean,
    saving: Boolean,
    screenshot: {
        type: File,
        default: null
    }
})

const emit = defineEmits([
    'update',
    'cancel',
    'screenshot-change'
])
</script>

<template>
    <Card class="ticket-details-card ticket-edit-card">

        <template #content>

            <div class="section-heading edit-heading">
                <div class="section-icon">
                    <i class="pi pi-pencil"></i>
                </div>

                <div>
                    <h2>Edit Ticket</h2>
                    <p>Update the ticket information below</p>
                </div>
            </div>

            <form @submit.prevent="emit('update')">

                <div class="ticket-edit-grid">

                    <div class="form-group">
                        <label>Ticket Title</label>

                        <InputText
                            v-model="editForm.title"
                            class="full-width"
                            placeholder="Enter ticket title"
                            required
                        />
                    </div>

                    <div class="form-group">
                        <label>Ticket Type</label>

                        <select
                            v-model="editForm.type"
                            class="form-input"
                        >
                            <option value="bug">Bug</option>
                            <option value="feature">Feature</option>
                        </select>
                    </div>

                    <div class="form-group full-column">
                        <label>Description</label>

                        <Textarea
                            v-model="editForm.description"
                            rows="4"
                            class="full-width"
                            placeholder="Describe the ticket..."
                        />
                    </div>

                    <div class="form-group">
                        <label>Status</label>

                        <select
                            v-model="editForm.status"
                            class="form-input"
                        >
                            <option
                                v-for="status in availableStatuses"
                                :key="status"
                                :value="status"
                            >
                                {{ status }}
                            </option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Deadline</label>

                        <input
                            v-model="editForm.deadline"
                            type="date"
                            class="form-input"
                        />
                    </div>

                    <template v-if="isManager">

                        <div class="form-group">
                            <label>Assign Developer</label>

                            <select
                                v-model="editForm.assigned_to"
                                class="form-input"
                                required
                            >
                                <option
                                    v-for="developer in developers"
                                    :key="developer.id"
                                    :value="developer.id"
                                >
                                    {{ developer.name }}
                                </option>
                            </select>
                        </div>

                    </template>

                    <template v-if="isManager || isDeveloper">

                        <div class="form-group">
                            <label>Assign QA</label>

                            <select
                                v-model="editForm.assigned_qa"
                                class="form-input"
                            >
                                <option value="">Not assigned</option>

                                <option
                                    v-for="qa in qaMembers"
                                    :key="qa.id"
                                    :value="qa.id"
                                >
                                    {{ qa.name }}
                                </option>
                            </select>
                        </div>

                    </template>

                    <div class="form-group full-column">
                        <label>Replace Screenshot (Optional)</label>

                        <input
                            type="file"
                            accept=".png,.gif,image/png,image/gif"
                            class="file-input"
                            @change="emit('screenshot-change', $event)"
                        />

                        <small v-if="screenshot">
                            Selected: {{ screenshot.name }}
                        </small>
                    </div>

                </div>

                <div class="edit-actions">

                    <Button
                        label="Cancel"
                        severity="secondary"
                        outlined
                        type="button"
                        @click="emit('cancel')"
                    />

                    <Button
                        label="Save Changes"
                        icon="pi pi-check"
                        type="submit"
                        :loading="saving"
                    />

                </div>

            </form>

        </template>

    </Card>
</template>

<style scoped>
.ticket-details-card {
    border: 1px solid #e8edf2;
    border-radius: 12px;
    background: #ffffff;
    box-shadow: 0 3px 12px rgba(20, 40, 60, 0.04);
}

.ticket-details-card :deep(.p-card-body) {
    padding: 24px;
}

.ticket-details-card :deep(.p-card-content) {
    padding: 0;
}

.ticket-edit-card {
    max-width: 900px;
}

.section-heading {
    display: flex;
    align-items: center;
    gap: 13px;
    margin-bottom: 22px;
}

.section-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 10px;
    background: #eaf4ff;
    color: #0787ed;
    font-size: 18px;
}

.section-heading h2 {
    margin: 0;
    color: #20252b;
    font-size: 21px;
    font-weight: 650;
}

.section-heading p {
    margin: 5px 0 0;
    color: #89929e;
    font-size: 13px;
}

.edit-heading {
    margin-bottom: 28px;
}

.ticket-edit-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 9px;
}

.form-group label {
    color: #303943;
    font-size: 14px;
    font-weight: 600;
}

.full-column {
    grid-column: 1 / -1;
}

.full-width {
    width: 100%;
}

.ticket-edit-grid :deep(.p-inputtext),
.ticket-edit-grid :deep(.p-textarea),
.ticket-edit-grid .form-input {
    width: 100%;
    min-height: 44px;
    border: 1px solid #dfe5ec;
    border-radius: 8px;
    background: #ffffff;
    color: #303943;
    font-size: 14px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.ticket-edit-grid :deep(.p-inputtext),
.ticket-edit-grid :deep(.p-textarea) {
    padding: 11px 13px;
}

.ticket-edit-grid .form-input {
    padding: 0 12px;
}

.ticket-edit-grid :deep(.p-inputtext:focus),
.ticket-edit-grid :deep(.p-textarea:focus),
.ticket-edit-grid .form-input:focus {
    outline: none;
    border-color: #0787ed;
    box-shadow: 0 0 0 3px rgba(7, 135, 237, 0.1);
}

.ticket-edit-grid input[type="file"] {
    width: 100%;
    padding: 12px;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    color: #586574;
    font-size: 13px;
}

.ticket-edit-grid small {
    color: #0787ed;
    font-size: 12px;
}

.edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 30px;
    padding-top: 22px;
    border-top: 1px solid #edf0f4;
}

@media (max-width: 600px) {
    .ticket-edit-grid {
        grid-template-columns: 1fr;
    }

    .full-column {
        grid-column: auto;
    }

    .ticket-details-card :deep(.p-card-body) {
        padding: 18px;
    }

    .edit-actions {
        flex-direction: column-reverse;
    }

    .edit-actions :deep(.p-button) {
        width: 100%;
    }
}
</style>
