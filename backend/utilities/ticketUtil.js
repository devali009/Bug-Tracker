const { ErrorCodes, UserConstants, TicketConstants } = require('../constants')

const throwError = (status, message) => {
    throw { status, message }
}

const validateTitle = (title) => {
    if (!title || !title.trim()) {
        throwError(ErrorCodes.BAD_REQUEST, 'Ticket title is required')
    }
}

const validateDeveloper = (developer, membership) => {
    if (!developer) {
        throwError(ErrorCodes.BAD_REQUEST, 'Assigned user must be a developer')
    }

    if (!membership) {
        throwError(ErrorCodes.BAD_REQUEST, 'Developer is not assigned to this project')
    }
}

const validateQA = (qa, membership) => {
    if (!qa) {
        throwError(ErrorCodes.BAD_REQUEST, 'Assigned user must be a QA')
    }

    if (!membership) {
        throwError(ErrorCodes.BAD_REQUEST, 'QA is not assigned to this project')
    }
}

const validateTypeAndStatus = (type, status) => {
    const allowedTypes = Object.values(TicketConstants.TYPES)
    const allowedStatuses = TicketConstants.ALLOWED_STATUSES[type] || []

    if (!allowedTypes.includes(type)) {
        throwError(ErrorCodes.BAD_REQUEST, 'Invalid ticket type')
    }

    if (!allowedStatuses.includes(status)) {
        throwError(ErrorCodes.BAD_REQUEST, `Invalid status for ${type}`)
    }
}

const checkProjectAccess = (project, user, membership) => {
    if (user.user_type === UserConstants.ROLES.MANAGER) {
        if (project.manager_id !== user.id) {
            throwError(ErrorCodes.FORBIDDEN, 'Access denied')
        }

        return
    }

    if (!membership) {
        throwError(ErrorCodes.FORBIDDEN, 'Access denied')
    }
}

const validateTicketCreationAccess = (project, user, membership) => {
    if (user.user_type === UserConstants.ROLES.MANAGER) {
        if (project.manager_id !== user.id) {
            throwError(
                ErrorCodes.FORBIDDEN,
                'You can only create tickets in your own projects'
            )
        }

        return
    }

    if (user.user_type === UserConstants.ROLES.QA) {
        if (!membership) {
            throwError(ErrorCodes.FORBIDDEN, 'Access denied')
        }

        return
    }

    throwError(ErrorCodes.FORBIDDEN, 'Only QA and managers can create tickets')
}

const validateTicketUpdateAccess = (ticket, project, user, data) => {
    const { assigned_to, assigned_qa } = data

    if (user.user_type === UserConstants.ROLES.MANAGER) {
        if (project.manager_id !== user.id) {
            throwError(ErrorCodes.FORBIDDEN, 'Access denied')
        }

        return
    }

    if (user.user_type === UserConstants.ROLES.DEVELOPER) {
        if (ticket.assigned_to !== user.id) {
            throwError(
                ErrorCodes.FORBIDDEN,
                'You are not assigned to this ticket'
            )
        }
        return
    }

    if (user.user_type === UserConstants.ROLES.QA) {
        if (ticket.assigned_qa !== user.id) {
            throwError(
                ErrorCodes.FORBIDDEN,
                'You are not assigned to this ticket'
            )
        }

        if (assigned_qa !== undefined) {
            throwError(ErrorCodes.FORBIDDEN, 'QA cannot change QA assignment')
        }

        return
    }

    throwError(ErrorCodes.FORBIDDEN, 'Access denied')
}


const validateTicketDeletionAccess = (ticket, project, user, membership) => {
    checkProjectAccess(project, user, membership)

    if (user.user_type === UserConstants.ROLES.MANAGER) {
        return
    }

    if (user.user_type === UserConstants.ROLES.QA) {
        if (Number(ticket.created_by) !== Number(user.id)) {
            throwError(
                ErrorCodes.FORBIDDEN,
                'You can only delete tickets created by you'
            )
        }

        return
    }

    throwError(
        ErrorCodes.FORBIDDEN,
        'Only QA and managers can delete tickets'
    )
}


module.exports = {
    throwError,
    validateTitle,
    validateDeveloper,
    validateQA,
    validateTypeAndStatus,
    checkProjectAccess,
    validateTicketCreationAccess,
    validateTicketUpdateAccess,
    validateTicketDeletionAccess
}