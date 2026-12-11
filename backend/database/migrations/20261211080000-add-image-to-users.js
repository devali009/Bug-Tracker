module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('users', 'image', {
            type: Sequelize.STRING,
            allowNull: true
        })
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('users', 'image')
    }
}
