const ProjectHandler = require('../../database/handlers/projectHandler')
const ProjectUtil = require('../../utilities/projectUtil')
const { ErrorCodes, UserConstants } = require('../../constants')
const EmailUtil = require('../../utilities/emailUtil')

const createProject = async (name, managerId, description) => {
    ProjectUtil.validateProjectName(name)

    return ProjectHandler.createProject({
        name: name.trim(),
        description: ProjectUtil.normalizeDescription(description),
        manager_id: managerId
    })
}

const getProjectById = async (projectId, userId) => {
    const user = await ProjectHandler.findUserById(userId)

    ProjectUtil.validateUserExists(user)

    const project = await ProjectHandler.findProjectById(projectId)

    ProjectUtil.validateProjectExists(project)

    let membership = null

    if (user.user_type !== UserConstants.ROLES.MANAGER) {
        membership = await ProjectHandler.findMembership(
            projectId,
            userId
        )
    }

    ProjectUtil.validateProjectAccess(project, user, membership)

    return project
}

const getProjects = async (userId, query) => {
    const user = await ProjectHandler.findUserById(userId)

    ProjectUtil.validateUserExists(user)

    const page = query.page === undefined ? 1 : Number(query.page)
    const limit = query.limit === undefined ? 10 : Number(query.limit)

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
    ) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Invalid pagination parameters'
        }
    }

    const offset = (page - 1) * limit
    const search = typeof query.search === 'string' ? query.search.trim() : ''

    let projects
    let count

    if (user.user_type === UserConstants.ROLES.MANAGER) {
        projects = await ProjectHandler.getManagedProjects(user, limit, offset, search)
        count = await ProjectHandler.countManagedProjects(user, search)
    } else {
        projects = await ProjectHandler.getAssignedProjects(user, limit, offset, search)
        count = await ProjectHandler.countAssignedProjects(user, search)
    }

    return {
        projects,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(count / limit),
            totalRecords: count,
            limit,
            hasNextPage: page * limit < count,
            hasPreviousPage: page > 1
        }
    }
}

const updateProject = async (projectId, managerId, name, description) => {
    ProjectUtil.validateProjectName(name)

    const project = await ProjectHandler.findManagerProject(
        projectId,
        managerId
    )

    if (!project) {

        throw {
            status: ErrorCodes.NOT_FOUND,
            message: 'Project not found'
        }
    }

    project.name = name.trim()

    if (description !== undefined) {
        project.description = ProjectUtil.normalizeDescription(description)
    }

    return ProjectHandler.saveProject(project)
}

const deleteProject = async (projectId, managerId) => {
    const project = await ProjectHandler.findManagerProject(
        projectId,
        managerId
    )

    if (!project) {

        throw {
            status: ErrorCodes.NOT_FOUND,
            message: 'Project not found'
        }
    }

    await ProjectHandler.deleteProject(project)

    return {
        message: 'Project deleted successfully'
    }
}

const assignMembers = async (projectId, managerId, userIds) => {
    ProjectUtil.validateMemberIds(userIds)

    const project = await ProjectHandler.findManagerProject(
        projectId,
        managerId
    )

    if (!project) {
        throw {
            status: ErrorCodes.NOT_FOUND,
            message: 'Project not found'
        }
    }

    const users = await ProjectHandler.findUsersByIds(userIds)

    ProjectUtil.validateUsersExist(users, userIds)
    ProjectUtil.validateAssignableUsers(users)

    const existingMembers = await ProjectHandler.findProjectMembers(
        projectId,
        userIds
    )

    const existingMemberIds = new Set(
        existingMembers.map(member => Number(member.user_id))
    )

    const newMembers = users.filter(
        user => !existingMemberIds.has(Number(user.id))
    )

    await ProjectHandler.assignMembers(projectId, userIds)

    await Promise.all(
        newMembers.map(user =>
            EmailUtil.notifyProjectAssignment(user, project)
        )
    )

    return {
        message: 'Members assigned successfully'
    }
}

const getAssignableUsers = () => {
    return ProjectHandler.getAssignableUsers()
}

const getProjectMembers = async (projectId, user) => {
    const project = await ProjectHandler.findProjectById(projectId)

    if (!project) {
        throw {
            status: ErrorCodes.NOT_FOUND,
            message: 'Project not found'
        }
    }

    let membership = null

    if (user.user_type !== UserConstants.ROLES.MANAGER) {
        membership = await ProjectHandler.findMembership(
            projectId,
            user.id
        )
    }

    ProjectUtil.validateProjectAccess(project, user, membership)

    return ProjectHandler.getProjectMembers(projectId)
}

module.exports = {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
    assignMembers,
    getAssignableUsers,
    getProjectMembers,
    getProjectById
}