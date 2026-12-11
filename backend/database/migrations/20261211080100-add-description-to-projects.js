module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('projects', 'description', {
            type: Sequelize.TEXT,
            allowNull: true
        })
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('projects', 'description')
    }
}
