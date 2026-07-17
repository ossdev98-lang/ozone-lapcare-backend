const { HeroBanner } = require('../models');
const { success, error } = require('../utils/response');
const { uploadToLocal, deleteFromLocal } = require('../middlewares/upload');

exports.getActiveHeroBanners = async (req, res) => {
  try {
    const banners = await HeroBanner.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return success(res, banners);
  } catch (err) { return error(res, err.message); }
};

exports.getAllHeroBanners = async (req, res) => {
  try {
    const banners = await HeroBanner.findAll({ order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return success(res, banners);
  } catch (err) { return error(res, err.message); }
};

exports.createHeroBanner = async (req, res) => {
  try {
    const { title, link, isActive, sortOrder } = req.body;
    if (!title) return error(res, 'Title is required', 400);
    if (!req.file) return error(res, 'Banner image is required', 400);
    const image = uploadToLocal(req.file, 'hero');
    const banner = await HeroBanner.create({ title, image, link, isActive: isActive !== 'false', sortOrder: Number(sortOrder) || 0 });
    return success(res, banner, 'Banner created', 201);
  } catch (err) { return error(res, err.message); }
};

exports.updateHeroBanner = async (req, res) => {
  try {
    const banner = await HeroBanner.findByPk(req.params.id);
    if (!banner) return error(res, 'Banner not found', 404);
    const update = { ...req.body };
    if (req.file) {
      deleteFromLocal(banner.image);
      update.image = uploadToLocal(req.file, 'hero');
    }
    if (update.isActive !== undefined) update.isActive = update.isActive === 'true';
    if (update.sortOrder !== undefined) update.sortOrder = Number(update.sortOrder);
    await banner.update(update);
    return success(res, banner, 'Banner updated');
  } catch (err) { return error(res, err.message); }
};

exports.deleteHeroBanner = async (req, res) => {
  try {
    const banner = await HeroBanner.findByPk(req.params.id);
    if (!banner) return error(res, 'Banner not found', 404);
    deleteFromLocal(banner.image);
    await banner.destroy();
    return success(res, null, 'Banner deleted');
  } catch (err) { return error(res, err.message); }
};
