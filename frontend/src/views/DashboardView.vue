<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import MultiSelect from 'primevue/multiselect'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'

import api from '../services/api'

const router = useRouter()

const user = JSON.parse(localStorage.getItem('user') || 'null')

const projects = ref([])
const projectName = ref('')
const showDialog = ref(false)

const loading = ref(false)
const error = ref('')

const availableUsers = ref([])
const selectedUserIds = ref([])
const selectedProject = ref(null)

const showMembersDialog = ref(false)
const loadingUsers = ref(false)
const success = ref('')

const isManager = user?.user_type === 'manager'

const fetchProjects = async () => {
    try {
        loading.value = true

        const response = await api.get('/projects')
        projects.value = response.data

    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to load projects'
    } finally {
        loading.value = false
    }
}

const createProject = async () => {
    if (!projectName.value.trim()) {
        return
    }

    try {
        error.value = ''

        const response = await api.post('/projects', {
            name: projectName.value
        })

        projects.value.unshift(response.data)

        projectName.value = ''
        showDialog.value = false

    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to create project'
    }
}

const openMembersDialog = async (project) => {
    selectedProject.value = project
    selectedUserIds.value = []
    error.value = ''
    success.value = ''

    showMembersDialog.value = true

    try {
        loadingUsers.value = true

        const response = await api.get('/projects/assignable-users')
        availableUsers.value = response.data

    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to load users'
    } finally {
        loadingUsers.value = false
    }
}

const assignMembers = async () => {
    try {
        error.value = ''
        success.value = ''

        await api.post(
            `/projects/${selectedProject.value.id}/members`,
            {
                userIds: selectedUserIds.value
            }
        )

        success.value = 'Members assigned successfully!'
        showMembersDialog.value = false

    } catch (err) {
        error.value = err.response?.data?.message || 'Unable to assign members'
    }
}

const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    router.push('/login')
}

onMounted(() => {
    fetchProjects()
})
</script>

<template>
    <div class="dashboard">

        <header class="dashboard-header">
            <div>
                <h2>Bug Tracker</h2>
                <p>Welcome, {{ user?.name }}</p>
            </div>

            <div class="header-actions">
                <span class="user-role">{{ user?.user_type }}</span>

                <Button
                    label="Logout"
                    icon="pi pi-sign-out"
                    severity="secondary"
                    @click="logout"
                />
            </div>
        </header>

        <main class="dashboard-content">

            <div class="projects-heading">
                <div>
                    <h1>My Projects</h1>
                    <p>Manage and view your projects</p>
                </div>

                <Button
                    v-if="isManager"
                    label="Create Project"
                    icon="pi pi-plus"
                    @click="showDialog = true"
                />
            </div>

            <p v-if="error" class="error-message">
                {{ error }}
            </p>

            <p v-if="loading">Loading projects...</p>

            <div v-else-if="projects.length" class="projects-grid">

                <Card
                    v-for="project in projects"
                    :key="project.id"
                    class="project-card"
                    @click="router.push(`/projects/${project.id}`)"
                >
                    <template #title>
                        {{ project.name }}
                    </template>

                    <template #content>
                        <p>Project ID: {{ project.id }}</p>

                        <Button
                            v-if="isManager"
                            label="Manage Members"
                            icon="pi pi-users"
                            severity="secondary"
                            class="member-button"
                            @click.stop="openMembersDialog(project)"
                        />
                    </template>
                </Card>

            </div>

            <div v-else-if="!error" class="empty-state">
                <i class="pi pi-folder-open"></i>
                <h3>No projects found</h3>
                <p>Your projects will appear here.</p>
            </div>

        </main>

        <Dialog
            v-model:visible="showDialog"
            modal
            header="Create New Project"
            :style="{ width: '400px' }"
        >

            <form @submit.prevent="createProject">

                <div class="form-group">
                    <label for="projectName">Project Name</label>

                    <InputText
                        id="projectName"
                        v-model="projectName"
                        placeholder="Enter project name"
                        class="project-input"
                        required
                    />
                </div>

                <div class="dialog-actions">
                    <Button
                        label="Cancel"
                        severity="secondary"
                        type="button"
                        @click="showDialog = false"
                    />

                    <Button
                        label="Create"
                        icon="pi pi-check"
                        type="submit"
                    />
                </div>

            </form>
        </Dialog>

        <Dialog
            v-model:visible="showMembersDialog"
            modal
            header="Assign Project Members"
            :style="{ width: '450px' }"
        >
            <div class="form-group">
                <label>Select Developers and QA Members</label>

                <p v-if="loadingUsers">Loading users...</p>

                <MultiSelect
                    v-else
                    v-model="selectedUserIds"
                    :options="availableUsers"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="Select Users"
                    display="chip"
                    class="project-input"
                    :maxSelectedLabels="3"
                />

                <small v-if="!loadingUsers && availableUsers.length === 0">
                    No developers or QA users found.
                </small>
            </div>

            <div class="dialog-actions">
                <Button
                    label="Cancel"
                    severity="secondary"
                    @click="showMembersDialog = false"
                />

                <Button
                    label="Assign Members"
                    icon="pi pi-check"
                    :disabled="loadingUsers || selectedUserIds.length === 0"
                    @click="assignMembers"
                />
            </div>
        </Dialog>

    </div>
</template>