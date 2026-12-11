<script setup>
import Card from 'primevue/card'
import Button from 'primevue/button'

defineProps({
    project: {
        type: Object,
        required: true
    },
    isManager: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['open', 'manage-members'])

const projectIcons = [
    'pi-folder',
    'pi-image',
    'pi-globe',
    'pi-code',
    'pi-box',
    'pi-desktop'
]

const getProjectIcon = (projectId) => {
    const index = Math.abs(Number(projectId) || 0) % projectIcons.length
    return projectIcons[index]
}

const getProjectIconColor = (projectId) => {
    const index = Math.abs(Number(projectId) || 0) % projectIcons.length
    return `project-icon-${index}`
}
</script>

<template>
    <Card class="project-card" @click="emit('open')">
        <template #content>

            <div
                class="project-icon"
                :class="getProjectIconColor(project.id)"
            >
                <i
                    :class="[
                        'pi',
                        getProjectIcon(project.id)
                    ]"
                ></i>
            </div>

            <h3 class="project-name">
                {{ project.name }}
            </h3>

            <p v-if="project.description" class="project-description">
                {{ project.description }}
            </p>

            <Button
                v-if="isManager"
                label="Manage Members"
                icon="pi pi-users"
                severity="secondary"
                outlined
                class="member-button"
                @click.stop="emit('manage-members')"
            />

        </template>
    </Card>
</template>

<style scoped>
.project-card {
    min-width: 0;
    border-radius: 3px;
    border: 1px solid #e5e7eb;
    background: #ffffff;
    color: #252b42;
    box-shadow: 0 5px 17px rgba(0, 0, 0, 0.055);
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.project-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 7px 20px rgba(0, 0, 0, 0.09);
}

.project-card :deep(.p-card-body) {
    padding: 20px;
}

.project-card :deep(.p-card-content) {
    padding: 0;
}

.project-icon {
    width: 53px;
    height: 53px;
    border-radius: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 20px;
    color: #111111;
    font-size: 25px;
}

.project-icon-0 {
    background: #62c9c5;
}

.project-icon-1 {
    background: #c3f66b;
}

.project-icon-2 {
    background: #ffa8b5;
}

.project-icon-3 {
    background: #9991e9;
}

.project-icon-4 {
    background: #f39a42;
}

.project-icon-5 {
    background: #80baf2;
}

.project-name {
    font-size: 14px;
    font-weight: 700;
    margin: 0;
    color: #111111;
}

.project-description {
    margin-top: 8px;
    color: #555555;
    font-size: 13px;
    line-height: 1.5;
    overflow-wrap: anywhere;
}

.member-button {
    margin-top: 15px;
    font-size: 12px;
}
</style>