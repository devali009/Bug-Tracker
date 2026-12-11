const ProjectManager = require('../managers/projectManager')

const {
    ErrorCodes,
    ProjectConstants
} = require('../../constants')

const createProject = async (req, res) => {
    try {
        const project = await ProjectManager.createProject(
            req.body.name,
            req.user.id,
            req.body.description
        )

        return res.status(201).json(project)

    } catch (error) {
        console.error('Create project error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.CREATE_FAILED
        })
    }
}

const getProjects = async (req, res) => {
    try {
        const projects = await ProjectManager.getProjects(
            req.user.id,
            req.query
        )

        return res.status(200).json(projects)

    } catch (error) {
        console.error('Get projects error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.FETCH_FAILED
        })
    }
}

const getProjectById = async (req, res) => {
    try {
        const project = await ProjectManager.getProjectById(
            req.params.projectId,
            req.user.id
        )

        return res.status(200).json(project)
    } catch (error) {
        console.error('Get project by id error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.FETCH_FAILED
        })
    }
}

const updateProject = async (req, res) => {
    try {
        const project = await ProjectManager.updateProject(
            req.params.projectId,
            req.user.id,
            req.body.name,
            req.body.description
        )

        return res.status(200).json(project)

    } catch (error) {
        console.error('Update project error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.UPDATE_FAILED
        })
    }
}

const deleteProject = async (req, res) => {
    try {
        const result = await ProjectManager.deleteProject(
            req.params.projectId,
            req.user.id
        )

        return res.status(200).json(result)

    } catch (error) {
        console.error('Delete project error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            message: error.status
                ? error.message
                : ProjectConstants.MESSAGES.DELETE_FAILED
        })
    }
}

module.exports = {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
    getProjectById
}