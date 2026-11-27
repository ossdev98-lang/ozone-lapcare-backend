'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Orders', 'customerName', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'customerEmail', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'customerPhone', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'serviceType', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'laptopDetails', {
      type: Sequelize.JSONB,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'dispatchDetails', {
      type: Sequelize.JSONB,
      allowNull: true,
    });
    await queryInterface.addColumn('Orders', 'isManualOrder', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });
    // Also update paymentMethod enum to include new values
    // Note: PostgreSQL doesn't support IF NOT EXISTS for enum values
    // These will fail silently if values already exist
    try {
      await queryInterface.sequelize.query(`ALTER TYPE "enum_Orders_paymentMethod" ADD VALUE 'cash on delivery'`);
    } catch (e) {}
    try {
      await queryInterface.sequelize.query(`ALTER TYPE "enum_Orders_paymentMethod" ADD VALUE 'card'`);
    } catch (e) {}
    try {
      await queryInterface.sequelize.query(`ALTER TYPE "enum_Orders_paymentMethod" ADD VALUE 'online'`);
    } catch (e) {}
    try {
      await queryInterface.sequelize.query(`ALTER TYPE "enum_Orders_paymentMethod" ADD VALUE 'upi'`);
    } catch (e) {}
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Orders', 'customerName');
    await queryInterface.removeColumn('Orders', 'customerEmail');
    await queryInterface.removeColumn('Orders', 'customerPhone');
    await queryInterface.removeColumn('Orders', 'serviceType');
    await queryInterface.removeColumn('Orders', 'laptopDetails');
    await queryInterface.removeColumn('Orders', 'dispatchDetails');
    await queryInterface.removeColumn('Orders', 'isManualOrder');
    // Note: Can't easily remove enum values in PostgreSQL
  }
};