<script setup>
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'

defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    ticket: {
        type: Object,
        default: null
    },
    deleting: {
        type: Boolean,
        default: false
    },
    error: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:visible', 'confirm'])
</script>

<template>
    <Dialog
        :visible="visible"
        header="Delete Ticket"
        modal
        :draggable="false"
        :closable="!deleting"
        :close-on-escape="!deleting"
        :style="{ width: '400px', maxWidth: 'calc(100vw - 32px)' }"
        @update:visible="emit('update:visible', $event)"
    >

        <div class="delete-dialog-content">

            <div class="delete-icon">
                <i class="pi pi-trash"></i>
            </div>

            <div class="delete-message">
                <p>
                    Are you sure you want to delete
                    <strong>{{ ticket?.title }}</strong>?
                </p>

                <span>
                    This action cannot be undone.
                </span>
            </div>

        </div>

        <p v-if="error" class="delete-error">
            {{ error }}
        </p>

        <template #footer>

            <Button
                label="Cancel"
                severity="secondary"
                outlined
                :disabled="deleting"
                @click="emit('update:visible', false)"
            />

            <Button
                label="Delete"
                icon="pi pi-trash"
                severity="danger"
                :loading="deleting"
                :disabled="deleting || !ticket"
                @click="emit('confirm')"
            />

        </template>

    </Dialog>
</template>

<style scoped>

.delete-dialog-content {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 8px 0;
}

.delete-icon {
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #fff0f1;
    color: #e65b69;
    font-size: 18px;
}

.delete-message {
    min-width: 0;
}

.delete-message p {
    margin: 0 0 8px;
    color: #292e33;
    font-size: 14px;
    line-height: 1.6;
    overflow-wrap: anywhere;
}

.delete-message span {
    color: #858990;
    font-size: 12px;
}

.delete-error {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 5px;
    background: #fff0f1;
    color: #d74758;
    font-size: 12px;
}

</style>