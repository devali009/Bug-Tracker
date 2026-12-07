const User = require('./user')
const Project = require('./project')
const Ticket = require('./ticket')
const ProjectMember = require('./projectMember')

User.hasMany(Project, {
    foreignKey: 'manager_id',
    as: 'managedProjects'
})

Project.belongsTo(User, {
    foreignKey: 'manager_id',
    as: 'manager'
})

Project.hasMany(Ticket, {
    foreignKey: 'project_id',
    as: 'tickets'
})

Ticket.belongsTo(Project, {
    foreignKey: 'project_id',
    as: 'project'
})

User.hasMany(Ticket, {
    foreignKey: 'created_by',
    as: 'createdTickets'
})

Ticket.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'creator'
})

User.hasMany(Ticket, {
    foreignKey: 'assigned_to',
    as: 'assignedTickets'
})

Ticket.belongsTo(User, {
    foreignKey: 'assigned_to',
    as: 'assignee'
})

Project.belongsToMany(User, {
    through: ProjectMember,
    foreignKey: 'project_id',
    otherKey: 'user_id',
    as: 'members'
})

User.belongsToMany(Project, {
    through: ProjectMember,
    foreignKey: 'user_id',
    otherKey: 'project_id',
    as: 'assignedProjects'
})

User.hasMany(Ticket, {
    foreignKey: 'assigned_qa',
    as: 'assignedQATickets'
})

Ticket.belongsTo(User, {
    foreignKey: 'assigned_qa',
    as: 'assignedQA'
})

module.exports = {
    User,
    Project,
    Ticket,
    ProjectMember
}

