const sequelize = require('../connection')
const { DataTypes } = require('sequelize')

const Project = sequelize.define(
    'Project',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        manager_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        tableName: 'projects',
        timestamps: true
    }
)

module.exports = Project