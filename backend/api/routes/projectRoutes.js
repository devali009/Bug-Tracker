const express = require('express')

const { assignMembers, getAssignableUsers, getProjectMembers } = require('../controllers/projectMemberController')
const { createProject, getProjects, updateProject, deleteProject, getProjectById } = require('../controllers/projectController')

const { createTicket, updateTicket, deleteTicket, getProjectTickets, getTicketById } = require('../controllers/ticketController')

const uploadScreenshot = require('../middleware/uploadImage')('screenshot')
const authenticateToken = require('../middleware/authenticateToken')
const authorizeRoles = require('../middleware/authorizeRoles')

const router = express.Router()

router.post('/', authenticateToken, authorizeRoles('manager'), createProject)

router.get('/', authenticateToken, getProjects)

router.get(
    '/assignable-users',
    authenticateToken,
    authorizeRoles('manager'),
    getAssignableUsers
)

router.get('/:projectId', authenticateToken, getProjectById)

router.post(
    '/:projectId/members',
    authenticateToken,
    authorizeRoles('manager'),
    assignMembers
)

router.get(
    '/:projectId/members',
    authenticateToken,
    getProjectMembers
)


router.put(
    '/:projectId',
    authenticateToken,
    authorizeRoles('manager'),
    updateProject
)


router.delete(
    '/:projectId',
    authenticateToken,
    authorizeRoles('manager'),
    deleteProject
)


router.post(
    '/:projectId/tickets',
    authenticateToken,
    authorizeRoles('manager', 'qa'),
    uploadScreenshot,
    createTicket
)

router.get('/:projectId/tickets', authenticateToken, getProjectTickets)

router.get('/:projectId/tickets/:ticketId', authenticateToken, getTicketById)

router.patch(
    '/:projectId/tickets/:ticketId',
    authenticateToken,
    uploadScreenshot,
    updateTicket
)

router.delete(
    '/:projectId/tickets/:ticketId',
    authenticateToken,
    authorizeRoles('manager', 'qa'),
    deleteTicket
)

module.exports = router