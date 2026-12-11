const { Op } = require('sequelize')
const { User, Project, ProjectMember } = require('../models')

const createProject = (data) => {
    return Project.create(data)
}

const findUserById = (userId) => {
    return User.findByPk(userId)
}

const projectSearch = (search) => {
    if (!search) return {}

    const pattern = search.replace(/[\\%_]/g, '\\$&')
    return { name: { [Op.iLike]: '%' + pattern + '%' } }
}

const getManagedProjects = (user, limit, offset, search) => {
    return user.getManagedProjects({
        where: projectSearch(search),
        limit,
        offset,
        order: [['createdAt', 'DESC']]
    })
}

const getAssignedProjects = (user, limit, offset, search) => {
    return user.getAssignedProjects({
        where: projectSearch(search),
        limit,
        offset,
        order: [['createdAt', 'DESC']]
    })
}

const countManagedProjects = (user, search) => {
    return user.countManagedProjects({ where: projectSearch(search) })
}

const countAssignedProjects = (user, search) => {
    return user.countAssignedProjects({ where: projectSearch(search) })
}

const findManagerProject = (projectId, managerId) => {
    return Project.findOne({
        where: {
            id: projectId,
            manager_id: managerId
        }
    })
}

const findUsersByIds = (userIds) => {
    return User.findAll({
        where: {
            id: userIds
        }
    })
}

const assignMembers = (projectId, userIds) => {
    return ProjectMember.bulkCreate(
        userIds.map(userId => ({
            project_id: projectId,
            user_id: userId
        })),
        {
            ignoreDuplicates: true
        }
    )
}

const saveProject = (project) => {
    return project.save()
}

const deleteProject = (project) => {
    return project.destroy()
}

const findProjectMembers = (projectId, userIds) => {
    return ProjectMember.findAll({
        where: {
            project_id: projectId,
            user_id: userIds
        },
        attributes: ['user_id']
    })
}

const getAssignableUsers = () => {
    return User.findAll({
        where: {
            user_type: ['dev', 'qa']
        },
        attributes: ['id', 'name', 'email', 'user_type'],
        order: [['name', 'ASC']]
    })
}

const getProjectMembers = async (projectId) => {
    const project = await Project.findByPk(projectId)

    if (!project) {
        return null
    }

    return project.getMembers({
        attributes: ['id', 'name', 'email', 'user_type']
    })
}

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

module.exports = {
    createProject,
    findUserById,
    getManagedProjects,
    getAssignedProjects,
    findManagerProject,
    findProjectMembers,
    findUsersByIds,
    assignMembers,
    saveProject,
    deleteProject,
    getAssignableUsers,
    getProjectMembers,
    findProjectById,
    findMembership,
    countManagedProjects,
    countAssignedProjects,
}