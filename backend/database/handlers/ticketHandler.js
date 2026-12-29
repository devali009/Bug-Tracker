const { Op } = require('sequelize')
const { TicketConstants } = require('../../constants')
const { User, Project, ProjectMember, Ticket } = require('../models')

const findProjectById = (projectId) => {
    return Project.findByPk(projectId)
}

const findMembership = (projectId, userId) => {
    return ProjectMember.findOne({
        where: {
            project_id: projectId,
            user_id: userId
        }
    })
}

const findUserByRole = (userId, userType) => {
    return User.findOne({
        where: {
            id: userId,
            user_type: userType
        }
    })
}

const findTicketByTitle = (title, projectId) => {
    return Ticket.findOne({
        where: {
            title,
            project_id: projectId
        }
    })
}

const createTicket = (data) => {
    return Ticket.create(data)
}

const findProjectTickets = (projectId, limit, offset, search, status = 'all') => {
    const where = { project_id: projectId }

    if (search) {
        const pattern = search.replace(/[\\%_]/g, '\\$&')
        where.title = { [Op.iLike]: '%' + pattern + '%' }
    }

    if (status === 'closed') {
        const { COMPLETED, RESOLVED } = TicketConstants.STATUSES
        where.status = [COMPLETED, RESOLVED]
    } else if (status !== 'all') {
        where.status = status
    }

    return Ticket.findAndCountAll({
        where,
        limit,
        offset,
        order: [['createdAt', 'DESC']]
    })
}

const findTicketById = (ticketId, projectId) => {
    return Ticket.findOne({
        where: {
            id: ticketId,
            project_id: projectId
        }
    })
}

const saveTicket = (ticket) => {
    return ticket.save()
}

const deleteTicket = (ticketId, projectId) => {
    return Ticket.destroy({
        where: {
            id: ticketId,
            project_id: projectId
        }
    })
}

module.exports = {
    findProjectById,
    findMembership,
    findUserByRole,
    findTicketByTitle,
    createTicket,
    findProjectTickets,
    findTicketById,
    saveTicket,
    deleteTicket
}