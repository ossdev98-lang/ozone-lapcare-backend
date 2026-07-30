const { AppLicense } = require('../models');
const { success, error, paginate } = require('../utils/response');
const { Op } = require('sequelize');

const generateLicenseKey = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [];
  for (let s = 0; s < 4; s++) {
    let seg = '';
    for (let i = 0; i < 4; i++) seg += chars.charAt(Math.floor(Math.random() * chars.length));
    segments.push(seg);
  }
  return segments.join('-');
};

exports.getLicenses = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', active } = req.query;
    const where = {};
    if (search) where.licenseKey = { [Op.iLike]: `%${search}%` };
    if (active !== undefined) where.active = active === 'true';
    const { count, rows } = await AppLicense.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });
    return paginate(res, rows, count, page, limit);
  } catch (err) { return error(res, err.message); }
};

exports.getLicense = async (req, res) => {
  try {
    const license = await AppLicense.findByPk(req.params.id);
    if (!license) return error(res, 'License not found', 404);
    return success(res, license);
  } catch (err) { return error(res, err.message); }
};

exports.createLicense = async (req, res) => {
  try {
    const { appName } = req.body;
    if (!appName) return error(res, 'App name is required', 400);
    const licenseKey = generateLicenseKey();
    const license = await AppLicense.create({ appName, licenseKey });
    return success(res, license, 'License created', 201);
  } catch (err) { return error(res, err.message); }
};

exports.updateLicense = async (req, res) => {
  try {
    const license = await AppLicense.findByPk(req.params.id);
    if (!license) return error(res, 'License not found', 404);
    await license.update(req.body);
    return success(res, license, 'License updated');
  } catch (err) { return error(res, err.message); }
};

exports.deleteLicense = async (req, res) => {
  try {
    const license = await AppLicense.findByPk(req.params.id);
    if (!license) return error(res, 'License not found', 404);
    await license.destroy();
    return success(res, null, 'License deleted');
  } catch (err) { return error(res, err.message); }
};

exports.regenerateKey = async (req, res) => {
  try {
    const license = await AppLicense.findByPk(req.params.id);
    if (!license) return error(res, 'License not found', 404);
    license.licenseKey = generateLicenseKey();
    license.isUsed = false;
    license.deviceInfo = null;
    await license.save();
    return success(res, license, 'License key regenerated');
  } catch (err) { return error(res, err.message); }
};

exports.verifyLicense = async (req, res) => {
  try {
    const { deviceInfo } = req.body;
    if (!deviceInfo || Object.keys(deviceInfo).length === 0) return error(res, 'Device info is required', 400);
    const licenses = await AppLicense.findAll({ where: { isUsed: true, active: true } });
    const approvedLicense = licenses.find(l => l.deviceInfo && JSON.stringify(l.deviceInfo) === JSON.stringify(deviceInfo));
    if (approvedLicense) {
      return success(res, { approved: true, requiresKey: false, appName: approvedLicense.appName, message: 'Device is approved' });
    }
    return success(res, { approved: false, requiresKey: true, message: 'This device is not approved. Please enter license key.' });
  } catch (err) { return error(res, err.message); }
};

exports.activateLicense = async (req, res) => {
  try {
    const { licenseKey, deviceInfo } = req.body;
    if (!licenseKey) return error(res, 'License key is required', 400);
    const license = await AppLicense.findOne({ where: { licenseKey } });
    if (!license) return error(res, 'Invalid license key', 404);
    if (!license.active) return error(res, 'License is inactive', 403);
    if (license.isUsed) return error(res, 'License key has already been used', 409);
    license.isUsed = true;
    license.deviceInfo = deviceInfo || {};
    await license.save();
    return success(res, { message: 'License activated successfully', appName: license.appName });
  } catch (err) { return error(res, err.message); }
};
