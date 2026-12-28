import { ref } from 'vue'
import projectService from '../services/projectService'

export default function useProjects() {
    const projects = ref([])
    const availableUsers = ref([])
    const pagination = ref({
        currentPage: 1,
        totalPages: 1,
        totalRecords: 0,
        limit: 6,
        hasNextPage: false,
        hasPreviousPage: false
    })

    const loading = ref(false)
    const loadingUsers = ref(false)
    const error = ref('')

    let latestRequest = 0

    const fetchProjects = async (page = 1, search) => {
        const request = ++latestRequest

        try {
            loading.value = true
            error.value = ''

            const response = await projectService.getProjects(page, 6, search)

            if (request !== latestRequest) return

            projects.value = response.projects
            pagination.value = response.pagination

        } catch (err) {
            if (request !== latestRequest) return

            error.value =
                err.response?.data?.message || 'Unable to load projects'
        } finally {
            if (request === latestRequest) loading.value = false
        }
    }

    const createProject = async (projectName, description) => {
        try {
            error.value = ''

            await projectService.createProject(projectName, description)

            return true
        } catch (err) {
            error.value =
                err.response?.data?.message || 'Unable to create project'

            return false
        }
    }

const fetchAssignableUsers = async (selectedProject) => {
    try {
        loadingUsers.value = true
        error.value = ''

        const users = await projectService.getAssignableUsers()

        const members = await projectService.getProjectMembers(
            selectedProject
        )

        const memberIds = new Set(members.map(member => member.id))

        availableUsers.value = users.filter(
            user => !memberIds.has(user.id)
        )

    } catch (err) {
    console.error('Error fetching assignable users:', err)

    error.value =
        err.response?.data?.message || err.message || 'Unable to load users'
    } finally {
        loadingUsers.value = false
    }
}

    const assignMembers = async (projectId, userIds) => {
        try {
            error.value = ''

            await projectService.assignMembers(projectId, userIds)

            return true
        } catch (err) {
            error.value =
                err.response?.data?.message || 'Unable to assign members'

            return false
        }
    }

    return {
        projects,
        availableUsers,
        pagination,
        loading,
        loadingUsers,
        error,
        fetchProjects,
        createProject,
        fetchAssignableUsers,
        assignMembers
    }
}
