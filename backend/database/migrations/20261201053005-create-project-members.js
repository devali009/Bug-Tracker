'use strict'

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('project_members', {
            project_id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                references: {
                    model: 'projects',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            user_id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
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
    },

    async down(queryInterface) {
        await queryInterface.dropTable('project_members')
    }
}