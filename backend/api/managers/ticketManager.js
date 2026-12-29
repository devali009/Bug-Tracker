const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const TicketHandler = require('../../database/handlers/ticketHandler')
const TicketUtil = require('../../utilities/ticketUtil')

const {
    ErrorCodes,
    UserConstants,
    TicketConstants
} = require('../../constants')

const EmailUtil = require('../../utilities/emailUtil')

const screenshotFolder = path.join(__dirname, '../../uploads/screenshots')


const saveScreenshot = async (file) => {
    if (!file) return null

    await fs.promises.mkdir(screenshotFolder, { recursive: true })

    const extension = file.mimetype === 'image/png' ? '.png' : '.gif'
    const filename = `${crypto.randomUUID()}${extension}`

    await fs.promises.writeFile(
        path.join(screenshotFolder, filename),
        file.buffer
    )

    return `/uploads/screenshots/${filename}`
}

const deleteScreenshot = async (screenshotPath) => {
    if (!screenshotPath || !screenshotPath.startsWith('/uploads/screenshots/')) {
        return
    }

    const filename = path.basename(screenshotPath)
    const filePath = path.join(screenshotFolder, filename)

    try {
        await fs.promises.unlink(filePath)
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error('Failed to delete screenshot:', error.message)
        }
    }
}


const checkProjectAccess = async (project, user) => {
    let membership = null

    if (user.user_type !== UserConstants.ROLES.MANAGER) {
        membership = await TicketHandler.findMembership(
            project.id,
            user.id
        )
    }

    TicketUtil.checkProjectAccess(project, user, membership)
}


const validateDeveloper = async (projectId, developerId) => {
    const developer = await TicketHandler.findUserByRole(
        developerId,
        UserConstants.ROLES.DEVELOPER
    )

    const membership = await TicketHandler.findMembership(
        projectId,
        developerId
    )

    TicketUtil.validateDeveloper(developer, membership)

    return developer
}

const validateQA = async (projectId, qaId) => {
    const qa = await TicketHandler.findUserByRole(
        qaId,
        UserConstants.ROLES.QA
    )

    const membership = await TicketHandler.findMembership(
        projectId,
        qaId
    )

    TicketUtil.validateQA(qa, membership)
}


const createTicket = async (projectId, data, user, file) => {
    const {
        title,
        description,
        deadline,
        type,
        status,
        assigned_to,
        assigned_qa
    } = data

    TicketUtil.validateTitle(title)

    if (!assigned_to) {
        TicketUtil.throwError(
            ErrorCodes.BAD_REQUEST,
            'Developer assignment is required'
        )
    }

    const project = await TicketHandler.findProjectById(projectId)

    if (!project) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Project not found'
        )
    }

    let membership = null

    if (user.user_type === UserConstants.ROLES.QA) {
        membership = await TicketHandler.findMembership(
            projectId,
            user.id
        )
    }

    TicketUtil.validateTicketCreationAccess(
        project,
        user,
        membership
    )

    const developer = await validateDeveloper(projectId, assigned_to)

    const ticketStatus = status || TicketConstants.STATUSES.NEW

    TicketUtil.validateTypeAndStatus(type, ticketStatus)

    const existingTicket = await TicketHandler.findTicketByTitle(
        title.trim(),
        projectId
    )

    if (existingTicket) {
        TicketUtil.throwError(
            ErrorCodes.CONFLICT,
            'A ticket with this title already exists in this project'
        )
    }

    let qaId = assigned_qa || null

    if (user.user_type === UserConstants.ROLES.QA) {
        qaId = user.id
    }

    if (qaId) {
        await validateQA(projectId, qaId)
    }

    let screenshotPath = null

    try {
        screenshotPath = await saveScreenshot(file)

        const ticket = await TicketHandler.createTicket({
            title: title.trim(),
            description,
            deadline,
            type,
            status: ticketStatus,
            project_id: projectId,
            created_by: user.id,
            assigned_qa: qaId,
            assigned_to,
            screenshot: screenshotPath
        })

        await EmailUtil.notifyTicketAssignment(developer, ticket, project)
        return ticket

    } catch (error) {
        if (screenshotPath) {
            await deleteScreenshot(screenshotPath)
        }

        throw error
    }
}


const getProjectTickets = async (projectId, user, query) => {
    const project = await TicketHandler.findProjectById(projectId)

    if (!project) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Project not found'
        )
    }

    await checkProjectAccess(project, user)

    const page = query.page === undefined ? 1 : Number(query.page)
    const limit = query.limit === undefined ? 10 : Number(query.limit)
    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1 ||
        limit > 100
    ) {
        TicketUtil.throwError(
            ErrorCodes.BAD_REQUEST,
            'Invalid pagination parameters'
        )
    }

    const offset = (page - 1) * limit

    const search = typeof query.search === 'string' ? query.search.trim() : ''
    const status = query.status ?? 'all'

    if (status !== 'all' && status !== 'closed' && !Object.values(TicketConstants.STATUSES).includes(status)) {
        TicketUtil.throwError(ErrorCodes.BAD_REQUEST, 'Invalid ticket status')
    }

    const { count, rows } = await TicketHandler.findProjectTickets(
        projectId,
        limit,
        offset,
        search,
        status
    )

    return {
        tickets: rows,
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

const getTicketById = async (projectId, ticketId, user) => {
    const ticket = await TicketHandler.findTicketById(
        ticketId,
        projectId
    )

    if (!ticket) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Ticket not found'
        )
    }

    const project = await TicketHandler.findProjectById(projectId)

    if (!project) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Project not found'
        )
    }

    await checkProjectAccess(project, user)

    return ticket
}


const updateTicket = async (projectId, ticketId, data, user, file) => {
    const {
        title,
        description,
        deadline,
        type,
        status,
        assigned_to,
        assigned_qa
    } = data

    const project = await TicketHandler.findProjectById(projectId)

    if (!project) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Project not found'
        )
    }

    const ticket = await TicketHandler.findTicketById(
        ticketId,
        projectId
    )

    if (!ticket) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Ticket not found'
        )
    }

    const previousDeveloperId = ticket.assigned_to

    TicketUtil.validateTicketUpdateAccess(
        ticket,
        project,
        user,
        data
    )

    if (title !== undefined && !title.trim()) {
        TicketUtil.throwError(
            ErrorCodes.BAD_REQUEST,
            'Title cannot be empty'
        )
    }
    const newAssignedQA = assigned_qa === '' ? null : assigned_qa

    const newType = type !== undefined ? type : ticket.type
    const newStatus = status !== undefined ? status : ticket.status

    TicketUtil.validateTypeAndStatus(newType, newStatus)
    let newDeveloper = null

    if (assigned_to !== undefined) {
        newDeveloper = await validateDeveloper(projectId, assigned_to)
    }

    if (newAssignedQA !== undefined && newAssignedQA !== null) {
        await validateQA(projectId, newAssignedQA)
    }

    let newScreenshotPath = null
    const oldScreenshotPath = ticket.screenshot

    try {
        if (file) {
            newScreenshotPath = await saveScreenshot(file)
        }

        if (title !== undefined) {
            ticket.title = title.trim()
        }

        if (description !== undefined) {
            ticket.description = description
        }

        if (deadline !== undefined) {
            ticket.deadline = deadline
        }

        ticket.type = newType
        ticket.status = newStatus

        if (assigned_to !== undefined) {
            ticket.assigned_to = assigned_to
        }

        if (newAssignedQA !== undefined) {
            ticket.assigned_qa = newAssignedQA
        }

        if (newScreenshotPath) {
            ticket.screenshot = newScreenshotPath
        }

        const updatedTicket = await TicketHandler.saveTicket(ticket)

        if (newScreenshotPath && oldScreenshotPath) {
            await deleteScreenshot(oldScreenshotPath)
        }

        if (
            newDeveloper &&
            Number(previousDeveloperId) !== Number(newDeveloper.id)
        ) {
            await EmailUtil.notifyTicketAssignment(
                newDeveloper,
                updatedTicket,
                project
            )
        }        

        return updatedTicket

    } catch (error) {
        if (newScreenshotPath) {
            await deleteScreenshot(newScreenshotPath)
        }

        throw error
    }
}

const deleteTicket = async (projectId, ticketId, user) => {
    const project = await TicketHandler.findProjectById(projectId)

    if (!project) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Project not found'
        )
    }

    let membership = null

    if (user.user_type !== UserConstants.ROLES.MANAGER) {
        membership = await TicketHandler.findMembership(
            projectId,
            user.id
        )
    }

    TicketUtil.checkProjectAccess(project, user, membership)

    const ticket = await TicketHandler.findTicketById(
        ticketId,
        projectId
    )

    if (!ticket) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Ticket not found'
        )
    }

    TicketUtil.validateTicketDeletionAccess(
        ticket,
        project,
        user,
        membership
    )

    const screenshotPath = ticket.screenshot

    const deletedCount = await TicketHandler.deleteTicket(
        ticketId,
        projectId
    )

    if (!deletedCount) {
        TicketUtil.throwError(
            ErrorCodes.NOT_FOUND,
            'Ticket not found'
        )
    }

    if (screenshotPath) {
        await deleteScreenshot(screenshotPath)
    }
}

module.exports = {
    createTicket,
    getProjectTickets,
    getTicketById,
    updateTicket,
    deleteTicket
}