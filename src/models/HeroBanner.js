'use strict';
module.exports = (sequelize, DataTypes) => {
  const HeroBanner = sequelize.define('HeroBanner', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    image: { type: DataTypes.STRING, allowNull: false },
    link: { type: DataTypes.STRING },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  });
  HeroBanner.associate = models => {};
  return HeroBanner;
};
