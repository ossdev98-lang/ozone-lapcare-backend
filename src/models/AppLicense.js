'use strict';
module.exports = (sequelize, DataTypes) => {
  const AppLicense = sequelize.define('AppLicense', {
    appName: { type: DataTypes.STRING(255), allowNull: false },
    licenseKey: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    isUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    deviceInfo: { type: DataTypes.JSONB, allowNull: true },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, {
    tableName: 'app_licenses',
  });
  AppLicense.associate = () => {};
  return AppLicense;
};
