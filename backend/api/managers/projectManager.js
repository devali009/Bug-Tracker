const ProjectHandler = require('../../database/handlers/projectHandler')
const ProjectUtil = require('../../utilities/projectUtil')
const { ErrorCodes, UserConstants } = require('../../constants')
const EmailUtil = require('../../utilities/emailUtil')

const createProject = async (name, managerId) => {
    ProjectUtil.validateProjectName(name)

    return ProjectHandler.createProject({
        name: name.trim(),
        manager_id: managerId
    })
}

const getProjects = async (userId) => {
    const user = await ProjectHandler.findUserById(userId)

    ProjectUtil.validateUserExists(user)

    if (user.user_type === UserConstants.ROLES.MANAGER) {
        return ProjectHandler.getManagedProjects(user)
    }

    return ProjectHandler.getAssignedProjects(user)
}

const updateProject = async (projectId, managerId, name) => {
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
    getProjectMembers
}