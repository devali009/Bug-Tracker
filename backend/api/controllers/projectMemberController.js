const ProjectManager = require('../managers/projectManager')

const {
    ErrorCodes,
    ProjectConstants
} = require('../../constants')

const assignMembers = async (req, res) => {
    try {
        const result = await ProjectManager.assignMembers(
            req.params.projectId,
            req.user.id,
            req.body.userIds
        )

        return res.status(200).json(result)

    } catch (error) {
        console.error('Assign members error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.ASSIGN_MEMBERS_FAILED
        })
    }
}

const getAssignableUsers = async (req, res) => {
    try {
        const users = await ProjectManager.getAssignableUsers()

        return res.status(200).json(users)

    } catch (error) {
        console.error('Get assignable users error:', error)

        return res.status(500).json({
            message: 'Unable to fetch users'
        })
    }
}

const getProjectMembers = async (req, res) => {
    try {
        const members = await ProjectManager.getProjectMembers(
            req.params.projectId,
            req.user
        )

        return res.status(200).json(members)

    } catch (error) {
        console.error('Get project members error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : 'Unable to fetch project members'
        })
    }
}

module.exports = { assignMembers, getAssignableUsers, getProjectMembers }