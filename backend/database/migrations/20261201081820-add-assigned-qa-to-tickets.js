'use strict'

module.exports = {
  async up(queryInterface, Sequelize){
    await queryInterface.addColumn('tickets', 'assigned_qa', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    })
  },

  async down(queryInterface, Sequelize){
    await queryInterface.removeColumn('tickets', 'assigned_qa')
  }
}
