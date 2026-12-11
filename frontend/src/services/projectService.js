import api from './api'

const getProjects = async (page = 1, limit = 6, search) => {
    const response = await api.get('/projects', {
        params: { page, limit, search }
    })
    return response.data
}

const createProject = async (projectName, description) => {
    const response = await api.post('/projects', {
        name: projectName,
        description
    })
    return response.data
}

const getAssignableUsers = async () => {
    const response = await api.get('/projects/assignable-users')
    return response.data
}

const assignMembers = async (projectId, userIds) => {
    const response = await api.post(
        `/projects/${projectId}/members`,
        { userIds }
    )
    return response.data
}

const getProject = async (projectId) => {
    const response = await api.get(`/projects/${projectId}`)
    return response.data
}

const getProjectMembers = async (projectId) => {
    const response = await api.get(`/projects/${projectId}/members`)
    return response.data
}

const getProjectDetails = async (projectId) => {
    const [project, members] = await Promise.all([
        getProject(projectId),
        getProjectMembers(projectId)
    ])

    return { project, members }
}

export default {
    getProjects,
    createProject,
    getAssignableUsers,
    assignMembers,
    getProject,
    getProjectMembers,
    getProjectDetails
}
