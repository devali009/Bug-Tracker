const { ErrorCodes, UserConstants } = require('../constants')

const validateProjectName = (name) => {
    if (!name || !name.trim()) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Project name is required'
        }
    }
}

const validateUserExists = (user) => {
    if (!user) {
        throw {
            status: ErrorCodes.NOT_FOUND,
            message: 'User not found'
        }
    }
}

const validateMemberIds = (userIds) => {
    if (!Array.isArray(userIds) || userIds.length === 0) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'userIds must be a non-empty array'
        }
    }
}

const validateUsersExist = (users, userIds) => {
    if (users.length !== new Set(userIds).size) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'One or more users do not exist'
        }
    }
}

const validateAssignableUsers = (users) => {
    const allowedRoles = [
        UserConstants.ROLES.DEVELOPER,
        UserConstants.ROLES.QA
    ]

    const invalidUsers = users.filter(
        user => !allowedRoles.includes(user.user_type)
    )

    if (invalidUsers.length > 0) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Only developers and QA members can be assigned'
        }
    }
}

const validateProjectAccess = (project, user, membership) => {
    if (user.user_type === UserConstants.ROLES.MANAGER) {
        if (project.manager_id !== user.id) {
            throw {
                status: ErrorCodes.FORBIDDEN,
                message: 'You do not have access to this project'
            }
        }

        return
    }

    if (!membership) {
        throw {
            status: ErrorCodes.FORBIDDEN,
            message: 'You are not a member of this project'
        }
    }
}


const validateProjectExists = (project) => {
    if (!project) {
        throw new Error('Project not found')
    }
}

const validateProjectMembership = (membership) => {
    if (!membership) {
        throw new Error('You do not have access to this project')
    }
}


const normalizeDescription = (description) => {
    if (description == null) return null

    if (typeof description !== 'string') {
        throw { status: ErrorCodes.BAD_REQUEST, message: 'Description must be text' }
    }

    return description.trim() || null
}

module.exports = {
    normalizeDescription,
    validateProjectName,
    validateUserExists,
    validateMemberIds,
    validateUsersExist,
    validateAssignableUsers,
    validateProjectAccess,
    validateProjectExists,
    validateProjectMembership
}