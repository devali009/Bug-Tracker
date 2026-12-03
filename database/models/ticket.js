const sequelize = require('../connection')
const { DataTypes } = require('sequelize')

const Ticket = sequelize.define(
    'Ticket',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        title: {
            type: DataTypes.STRING,
            allowNull: false
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        deadline: {
            type: DataTypes.DATE,
            allowNull: true
        },

        screenshot: {
            type: DataTypes.STRING,
            allowNull: true
        },

        type: {
            type: DataTypes.ENUM('bug', 'feature'),
            allowNull: false
        },

        status: {
            type: DataTypes.ENUM('new', 'started', 'completed', 'resolved'),
            allowNull: false,
            defaultValue: 'new'
        },

        project_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        assigned_to: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        assigned_qa: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
    },
    {
        tableName: 'tickets',
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['project_id', 'title'],
                name: 'tickets_project_id_title_unique'
            }
        ],
        validate: {
            validStatusForType() {
                if (this.type === 'bug' && this.status === 'completed') {
                    throw new Error('Bugs cannot have completed status')
                }

                if (this.type === 'feature' && this.status === 'resolved') {
                    throw new Error('Features cannot have resolved status')
                }
            }
        }
    }
)

module.exports = Ticket