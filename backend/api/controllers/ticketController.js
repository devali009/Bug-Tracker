const TicketManager = require('../managers/ticketManager')

const {
    ErrorCodes,
    TicketConstants
} = require('../../constants')

const handleError = (res, error, message) => {
    console.error('Ticket error:', error)

    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(ErrorCodes.CONFLICT).json({
            message: TicketConstants.MESSAGES.DUPLICATE_TICKET
        })
    }

    return res.status(
        error.status || ErrorCodes.INTERNAL_SERVER_ERROR
    ).json({
        message: error.status
            ? error.message
            : message
    })
}

const createTicket = async (req, res) => {
    try {
        const ticket = await TicketManager.createTicket(
            req.params.projectId,
            req.body,
            req.user,
            req.file
        )

        return res.status(201).json({
            message: 'Ticket created successfully',
            ticket
        })

    } catch (error) {
        return handleError(
            res,
            error,
            TicketConstants.MESSAGES.CREATE_FAILED
        )
    }
}

const getProjectTickets = async (req, res) => {
    try {
        const tickets = await TicketManager.getProjectTickets(
            req.params.projectId,
            req.user,
            req.query
        )

        return res.status(200).json(tickets)

    } catch (error) {
        return handleError(
            res,
            error,
            TicketConstants.MESSAGES.FETCH_FAILED
        )
    }
}

const getTicketById = async (req, res) => {
    try {
        const ticket = await TicketManager.getTicketById(
            req.params.projectId,
            req.params.ticketId,
            req.user
        )

        return res.status(200).json(ticket)

    } catch (error) {
        return handleError(
            res,
            error,
            TicketConstants.MESSAGES.FETCH_ONE_FAILED
        )
    }
}

const updateTicket = async (req, res) => {
    try {
        const ticket = await TicketManager.updateTicket(
            req.params.projectId,
            req.params.ticketId,
            req.body,
            req.user,
            req.file
        )

        return res.status(200).json({
            message: 'Ticket updated successfully',
            ticket
        })

    } catch (error) {
        return handleError(
            res,
            error,
            TicketConstants.MESSAGES.UPDATE_FAILED
        )
    }
}


const deleteTicket = async (req, res) => {
    try {
        await TicketManager.deleteTicket(
            req.params.projectId,
            req.params.ticketId,
            req.user
        )

        return res.status(200).json({
            message: 'Ticket deleted successfully'
        })

    } catch (error) {
        return handleError(
            res,
            error,
            TicketConstants.MESSAGES.DELETE_FAILED
        )
    }
}

module.exports = {
    createTicket,
    getProjectTickets,
    getTicketById,
    updateTicket,
    deleteTicket
}