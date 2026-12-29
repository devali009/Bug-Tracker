<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import Button from 'primevue/button'
import InputText from 'primevue/inputtext'

import CreateProjectDialog from '../components/projects/CreateProjectDialog.vue'
import AssignMembersDialog from '../components/projects/AssignMembersDialog.vue'

import AppHeader from '../components/common/AppHeader.vue'
import ProjectCard from '../components/projects/ProjectCard.vue'
import Pagination from '../components/common/Pagination.vue'

import useDebouncedSearch from '../composables/useDebouncedSearch'
import useProjects from '../composables/useProjects'

const router = useRouter()
const route = useRoute()

const user = JSON.parse(localStorage.getItem('user') || 'null')
const isManager = user?.user_type === 'manager'

const {
    projects,
    availableUsers,
    pagination,
    loading,
    loadingUsers,
    error,
    fetchProjects,
    createProject: saveProject,
    fetchAssignableUsers,
    assignMembers: saveMembers
} = useProjects()

const projectName = ref('')
const projectDescription = ref('')
const showDialog = ref(false)

const selectedUserIds = ref([])
const selectedProject = ref(null)
const showMembersDialog = ref(false)

const searchQuery = ref('')
const debouncedSearch = useDebouncedSearch(searchQuery)

const changePage = (page) => {
    router.push({
        query: {
            ...route.query,
            page: page === 1 ? undefined : String(page)
        }
    })
}

const loadProjects = () => {
    return fetchProjects(Number(route.query.page) || 1, debouncedSearch.value)
}

watch(
    [() => route.query.page, debouncedSearch],
    ([newPage, search], [, previousSearch]) => {
        const page = Number(newPage)

        if (newPage !== undefined && ((previousSearch !== undefined && search !== previousSearch) || !Number.isInteger(page) || page < 1)) {
            changePage(1)
            return
        }

        loadProjects()
    },
    { immediate: true }
)

const createProject = async () => {
    if (!projectName.value.trim()) {
        return
    }

    const success = await saveProject(projectName.value.trim(), projectDescription.value)

    if (success) {
        projectName.value = ''
        projectDescription.value = ''
        showDialog.value = false
        await loadProjects()
    }
}

const openMembersDialog = async (project) => {
    selectedProject.value = project
    selectedUserIds.value = []

    showMembersDialog.value = true

    await fetchAssignableUsers(project.id)
}

const assignMembers = async () => {
    const success = await saveMembers(
        selectedProject.value.id,
        selectedUserIds.value
    )

    if (success) {
        showMembersDialog.value = false
    }
}

</script>

<template>
    <div class="dashboard">

        <AppHeader :user="user" />
        <main class="dashboard-content">

            <section class="projects-topbar">

                <div class="welcome-section">
                    <h1>My Projects</h1>

                    <p>
                        Hi {{ user?.name || 'there' }}, welcome to ManageBug
                    </p>
                </div>

                <div class="project-actions">

                    <div class="project-search">
                        <i class="pi pi-search"></i>

                        <InputText
                            v-model="searchQuery"
                            placeholder="Search for Projects here"
                        />
                    </div>

                    <Button
                        v-if="isManager"
                        label="Create Project"
                        icon="pi pi-plus"
                        class="create-project-button"
                        @click="showDialog = true"
                    />

                </div>

            </section>

            <p v-if="error" class="error-message">
                {{ error }}
            </p>

            <div v-if="loading" class="loading-state">
                Loading projects...
            </div>

            <section
                v-else-if="projects.length"
                class="projects-grid grid-view"
            >
                <ProjectCard
                    v-for="project in projects"
                    :key="project.id"
                    :project="project"
                    :is-manager="isManager"
                    @open="router.push(`/projects/${project.id}`)"
                    @manage-members="openMembersDialog(project)"
                />
            </section>

            <div
                v-else-if="!error"
                class="empty-state"
            >
                <i class="pi pi-folder-open"></i>

                <h3>No projects found</h3>

                <p>
                    Try changing your search or create a new project.
                </p>
            </div>

            <Pagination
                v-if="!loading"
                :pagination="pagination"
                @change-page="changePage"
            />
        </main>

        <CreateProjectDialog
            v-model:visible="showDialog"
            v-model:project-name="projectName"
            v-model:description="projectDescription"
            @create="createProject"
        />
        
        <AssignMembersDialog
            v-model:visible="showMembersDialog"
            v-model:selected-user-ids="selectedUserIds"
            :users="availableUsers"
            :loading="loadingUsers"
            @assign="assignMembers"
        />

    </div>
</template>

<style scoped>

.dashboard {
    min-height: 100vh;
    background: #ffffff;
    color: #171717;
}

.dashboard-content {
    width: 90%;
    max-width: 1072px;
    min-height: calc(100vh - 86px);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
}

.projects-topbar {
    min-height: 80px;
    margin-top: 13px;
    padding: 12px 0 12px 18px;
    border-bottom: 1px solid #eeeeee;
    border-left: 4px solid #64a891;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
}

.welcome-section h1 {
    font-size: 16px;
    font-weight: 700;
    margin: 0 0 6px;
}

.welcome-section p {
    color: #888888;
    font-size: 13px;
    margin: 0;
}

.project-actions {
    display: flex;
    align-items: center;
    gap: 20px;
}

.project-search {
    width: 310px;
    height: 41px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 15px;
    background: #f1f1f1;
    border: 1px solid #e5e5e5;
    border-radius: 5px;
}

.project-search i {
    color: #555555;
    font-size: 14px;
}

.project-search :deep(.p-inputtext) {
    width: 100%;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    box-shadow: none;
    color: #222222;
    font-size: 13px;
}

.project-search :deep(.p-inputtext:focus) {
    box-shadow: none;
    border: none;
}

.project-search :deep(.p-inputtext::placeholder) {
    color: #777777;
    opacity: 1;
}

.create-project-button {
    height: 41px;
    padding: 0 20px;
    border-radius: 5px;
    background: #0785ed;
    border: none;
    font-size: 13px;
    white-space: nowrap;
}

.create-project-button:hover {
    background: #0675d2;
}

.projects-grid {
    margin-top: 28px;
    display: grid;
    gap: 30px;
}

.grid-view {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}

.loading-state {
    padding: 50px 0;
    text-align: center;
    color: #888888;
}

.empty-state {
    padding: 80px 20px;
    text-align: center;
    color: #888888;
}

.empty-state i {
    font-size: 40px;
    color: #bbbbbb;
}

.empty-state h3 {
    color: #333333;
    margin-bottom: 8px;
}

.empty-state p {
    font-size: 13px;
}

.error-message {
    color: #dc2626;
    font-size: 13px;
    margin-top: 15px;
}
@media (max-width: 700px) {
    .projects-topbar,
    .project-actions {
        align-items: stretch;
        flex-direction: column;
    }

    .project-search {
        width: 100%;
    }

    .grid-view {
        grid-template-columns: 1fr;
    }
}
</style>