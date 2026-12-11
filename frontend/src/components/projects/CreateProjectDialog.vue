<script setup>
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'

defineProps({
    visible: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:visible', 'create'])

const projectName = defineModel('projectName')
const description = defineModel('description')

const createProject = () => {
    if (!projectName.value.trim()) {
        return
    }

    emit('create')
}
</script>

<template>
    <Dialog
        :visible="visible"
        @update:visible="emit('update:visible', $event)"
        modal
        header="Add new Project"
        :style="{ width: '650px', maxWidth: 'calc(100vw - 32px)' }"
        class="project-dialog"
    >
        <form @submit.prevent="createProject">
            <div class="form-group">
                <label for="projectName">Project name</label>

                <InputText
                    id="projectName"
                    v-model="projectName"
                    placeholder="Enter project name"
                    class="project-field"
                    required
                />
            </div>

            <div class="form-group">
                <label for="projectDescription">Description</label>
                <Textarea id="projectDescription" v-model="description" rows="3" class="project-field" />
            </div>

            <div class="dialog-actions">
                <Button
                    label="Add"
                    type="submit"
                    class="dialog-add-button"
                />

                <Button
                    label="Cancel"
                    severity="secondary"
                    outlined
                    type="button"
                    class="dialog-cancel-button"
                    @click="emit('update:visible', false)"
                />
            </div>
        </form>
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

:global(.project-dialog.p-dialog) {
    background: #ffffff;
    color: #171717;
    border: 1px solid #eeeeee;
    border-radius: 8px;
    box-shadow: 0 10px 35px rgba(0, 0, 0, 0.12);
}

:global(.project-dialog .p-dialog-close-button) {
    color: #555555;
}

.project-field {
    width: 100%;
    min-height: 48px;
    padding: 12px 15px;
    color: #222222;
    background: #ffffff;
    border: 1px solid #d6d6d6;
    border-radius: 6px;
    box-shadow: none;
    font-size: 14px;
}

.project-field::placeholder {
    color: #666666;
}

.project-field:focus {
    border-color: #0785ed;
    box-shadow: 0 0 0 2px rgba(7, 133, 237, 0.1);
}

.form-group + .form-group {
    margin-top: 16px;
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

.dialog-add-button {
    background: #0785ed;
    border: 1px solid #0785ed;
    color: #ffffff;
}

.dialog-add-button:hover {
    background: #0675d2;
    border-color: #0675d2;
}

.dialog-cancel-button {
    background: #ffffff;
    border: 1px solid #cccccc;
    color: #222222;
}

.dialog-cancel-button:hover {
    background: #f7f7f7;
    border-color: #aaaaaa;
}
</style>
