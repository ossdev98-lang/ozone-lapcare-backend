'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('app_licenses', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      appName: { type: Sequelize.STRING(255), allowNull: false },
      licenseKey: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      isUsed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      deviceInfo: { type: Sequelize.JSONB, allowNull: true },
      active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('app_licenses');
  }
};
