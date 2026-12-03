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

module.exports = { assignMembers }