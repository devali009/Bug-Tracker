'use strict'

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('tickets', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },

            title: {
                type: Sequelize.STRING,
                allowNull: false
            },

            description: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            deadline: {
                type: Sequelize.DATE,
                allowNull: true
            },

            screenshot: {
                type: Sequelize.STRING,
                allowNull: true
            },

            type: {
                type: Sequelize.ENUM('bug', 'feature'),
                allowNull: false
            },

            status: {
                type: Sequelize.ENUM('new', 'started', 'completed', 'resolved'),
                allowNull: false,
                defaultValue: 'new'
            },

            project_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'projects',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },

            created_by: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },

            assigned_to: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },

            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        })

        await queryInterface.addConstraint('tickets', {
            fields: ['project_id', 'title'],
            type: 'unique',
            name: 'tickets_project_id_title_unique'
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('tickets')

        await queryInterface.dropEnum('enum_tickets_type')
        await queryInterface.dropEnum('enum_tickets_status')
    }
}