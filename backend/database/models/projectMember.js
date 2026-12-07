const sequelize = require('../connection')
const { DataTypes } = require('sequelize')

const ProjectMember = sequelize.define(
    'ProjectMember',
    {
        project_id: {
            type: DataTypes.INTEGER,
            primaryKey: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true
        }
    },
    {
        tableName: 'project_members',
        timestamps: true
    }
)

module.exports = ProjectMember