const { Review, Product, Wishlist, Address, Coupon, RepairService, RepairBooking, User, Order, OrderItem, Offer, Setting } = require('../models');
const { success, error, paginate } = require('../utils/response');
const { Op } = require('sequelize');

// Reviews
exports.createReview = async (req, res) => {
  try {
    const { productId, rating, title, body } = req.body;
    const exists = await Review.findOne({ where: { productId, userId: req.user.id } });
    if (exists) return error(res, 'Already reviewed this product', 409);
    const review = await Review.create({ productId, userId: req.user.id, rating, title, body });
    const allReviews = await Review.findAll({ where: { productId } });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await Product.update({ avgRating: avg.toFixed(1), totalReviews: allReviews.length }, { where: { id: productId } });
    return success(res, review, 'Review submitted', 201);
  } catch (err) { return error(res, err.message); }
};

exports.getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { count, rows } = await Review.findAndCountAll({
      where: { productId: req.params.productId, isApproved: true },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar'] }],
      order: [['createdAt', 'DESC']], limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit),
    });
    return paginate(res, rows, count, page, limit);
  } catch (err) { return error(res, err.message); }
};

// Wishlist
exports.getWishlist = async (req, res) => {
  try {
    const items = await Wishlist.findAll({ where: { userId: req.user.id }, include: [{ model: Product, as: 'product' }] });
    return success(res, items);
  } catch (err) { return error(res, err.message); }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const exists = await Wishlist.findOne({ where: { userId: req.user.id, productId } });
    if (exists) { await exists.destroy(); return success(res, { added: false }, 'Removed from wishlist'); }
    await Wishlist.create({ userId: req.user.id, productId });
    return success(res, { added: true }, 'Added to wishlist');
  } catch (err) { return error(res, err.message); }
};

// Addresses
exports.getAddresses = async (req, res) => {
  try {
    const addrs = await Address.findAll({ where: { userId: req.user.id } });
    return success(res, addrs);
  } catch (err) { return error(res, err.message); }
};

exports.createAddress = async (req, res) => {
  try {
    if (req.body.isDefault) await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    const addr = await Address.create({ ...req.body, userId: req.user.id });
    return success(res, addr, 'Address added', 201);
  } catch (err) { return error(res, err.message); }
};

exports.updateAddress = async (req, res) => {
  try {
    const addr = await Address.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!addr) return error(res, 'Address not found', 404);
    if (req.body.isDefault) await Address.update({ isDefault: false }, { where: { userId: req.user.id } });
    await addr.update(req.body);
    return success(res, addr, 'Address updated');
  } catch (err) { return error(res, err.message); }
};

exports.deleteAddress = async (req, res) => {
  try {
    const addr = await Address.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!addr) return error(res, 'Address not found', 404);
    await addr.destroy();
    return success(res, null, 'Address deleted');
  } catch (err) { return error(res, err.message); }
};

// Coupons
exports.validateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ where: { code: req.body.code.toUpperCase(), isActive: true } });
    if (!coupon || (coupon.expiresAt && coupon.expiresAt < new Date())) return error(res, 'Invalid or expired coupon', 404);
    return success(res, coupon);
  } catch (err) { return error(res, err.message); }
};

exports.getCoupons = async (req, res) => {
  try { return success(res, await Coupon.findAll()); } catch (err) { return error(res, err.message); }
};
exports.createCoupon = async (req, res) => {
  try { return success(res, await Coupon.create({ ...req.body, code: req.body.code.toUpperCase() }), 'Coupon created', 201); } catch (err) { return error(res, err.message); }
};
exports.updateCoupon = async (req, res) => {
  try {
    const c = await Coupon.findByPk(req.params.id);
    if (!c) return error(res, 'Coupon not found', 404);
    await c.update(req.body);
    return success(res, c);
  } catch (err) { return error(res, err.message); }
};
exports.deleteCoupon = async (req, res) => {
  try { await Coupon.destroy({ where: { id: req.params.id } }); return success(res, null, 'Coupon deleted'); } catch (err) { return error(res, err.message); }
};

// Repair
exports.getRepairServices = async (req, res) => {
  try { return success(res, await RepairService.findAll({ where: { isActive: true } })); } catch (err) { return error(res, err.message); }
};
exports.createRepairBooking = async (req, res) => {
  try {
    const booking = await RepairBooking.create({ ...req.body, userId: req.user?.id });
    return success(res, booking, 'Repair booking submitted', 201);
  } catch (err) { return error(res, err.message); }
};
exports.getMyRepairBookings = async (req, res) => {
  try {
    const bookings = await RepairBooking.findAll({ where: { userId: req.user.id }, include: [{ model: RepairService, as: 'service' }] });
    return success(res, bookings);
  } catch (err) { return error(res, err.message); }
};
exports.mergeRepairBookings = async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email && !name) return error(res, 'Email or name is required', 400);
    const where = { userId: null };
    if (email) where.email = email;
    if (name) where.name = name;
    const [updated] = await RepairBooking.update({ userId: req.user.id }, { where });
    return success(res, { merged: updated }, updated ? 'Bookings merged' : 'No bookings to merge');
  } catch (err) { return error(res, err.message); }
};
exports.getAllRepairBookings = async (req, res) => {
  try { return success(res, await RepairBooking.findAll({ include: [{ model: RepairService, as: 'service' }], order: [['createdAt', 'DESC']] })); } catch (err) { return error(res, err.message); }
};
exports.updateRepairBooking = async (req, res) => {
  try {
    const booking = await RepairBooking.findByPk(req.params.id);
    if (!booking) return error(res, 'Booking not found', 404);
    await booking.update(req.body);
    return success(res, booking);
  } catch (err) { return error(res, err.message); }
};

exports.createRepairPaymentOrder = async (req, res) => {
  try {
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const booking = await RepairBooking.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!booking) return error(res, 'Booking not found', 404);
    if (!booking.confirmBookingAmount) return error(res, 'No booking amount set', 400);
    const order = await razorpay.orders.create({
      amount: Math.round(parseFloat(booking.confirmBookingAmount) * 100),
      currency: 'INR',
      receipt: `repair_${booking.id}`,
    });
    return success(res, { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) { return error(res, err.message); }
};

exports.verifyRepairPayment = async (req, res) => {
  try {
    const crypto = require('crypto');
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    if (expected !== razorpay_signature) return error(res, 'Payment verification failed', 400);
    const booking = await RepairBooking.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!booking) return error(res, 'Booking not found', 404);
    await booking.update({ paymentId: razorpay_payment_id, paymentStatus: 'paid' });
    return success(res, null, 'Payment verified successfully');
  } catch (err) { return error(res, err.message); }
};

// Admin - Dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalRevenue, totalOrders, totalProducts, totalCustomers, recentOrders, topProducts] = await Promise.all([
      Order.sum('total', { where: { status: 'delivered' } }),
      Order.count(),
      Product.count({ where: { status: 'active' } }),
      User.count({ where: { role: 'CUSTOMER' } }),
      Order.findAll({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }], order: [['createdAt', 'DESC']], limit: 5 }),
      Product.findAll({ order: [['totalSold', 'DESC']], limit: 5, attributes: ['id', 'name', 'totalSold', 'price', 'thumbnail'] }),
    ]);
    const tableName = Order.getTableName()
    const monthlyRaw = await Order.sequelize.query(`
      SELECT EXTRACT(YEAR FROM "createdAt") AS year, EXTRACT(MONTH FROM "createdAt") AS month,
             SUM(total) AS revenue, COUNT(id) AS orders
      FROM "${tableName}"
      GROUP BY year, month
      ORDER BY year ASC, month ASC
    `, { type: Order.sequelize.QueryTypes.SELECT, raw: true });
    const monthlyData = monthlyRaw.map(r => ({
      month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][(parseInt(r.month) || 1) - 1],
      revenue: parseFloat(r.revenue) || 0,
      orders: parseInt(r.orders) || 0
    }));
    return success(res, { totalRevenue: totalRevenue || 0, totalOrders, totalProducts, totalCustomers, recentOrders, topProducts, monthlyData });
  } catch (err) { return error(res, err.message); }
};

// Admin - Users
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { count, rows } = await User.findAndCountAll({ where: { role: 'CUSTOMER' }, attributes: { exclude: ['password', 'refreshToken'] }, order: [['createdAt', 'DESC']], limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit) });
    return paginate(res, rows, count, page, limit);
  } catch (err) { return error(res, err.message); }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return error(res, 'User not found', 404);
    await user.update({ status: req.body.status });
    return success(res, null, 'User status updated');
  } catch (err) { return error(res, err.message); }
};

// Admin - Reviews
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({ include: [{ model: User, as: 'user', attributes: ['name', 'email'] }, { model: Product, as: 'product', attributes: ['name'] }], order: [['createdAt', 'DESC']] });
    return success(res, reviews);
  } catch (err) { return error(res, err.message); }
};

exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return error(res, 'Review not found', 404);
    await review.update(req.body);
    return success(res, review);
  } catch (err) { return error(res, err.message); }
};

// Notifications
exports.getNotifications = async (req, res) => {
  try {
    const { Notification } = require('../models');
    const notifications = await Notification.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']], limit: 20 });
    return success(res, notifications);
  } catch (err) { return error(res, err.message); }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const { Notification } = require('../models');
    await Notification.update({ isRead: true }, { where: { userId: req.user.id, ...(req.params.id !== 'all' && { id: req.params.id }) } });
    return success(res, null, 'Notifications marked as read');
  } catch (err) { return error(res, err.message); }
};

// Admin - WhatsApp Broadcast
// Broadcast types: define which vars come from user data vs admin input
// adminFields: fields admin fills in UI, in order they appear in the template after user-specific vars
// buildBodyValues(user, adminFields): returns the full bodyValues array for this user
const BROADCAST_TYPES = {
  followup_regarding_case: {
    label: 'Followup Regarding Case',
    templateName: 'Followup Regarding Case',
    adminFields: [
      { key: 'date', label: 'Interaction Date', placeholder: 'e.g. 25 June 2026' },
      { key: 'update', label: 'Case Update', placeholder: 'e.g. Your order has been shipped' },
    ],
    // {{1}} = name (auto), {{2}} = date (admin), {{3}} = update (admin)
    buildBodyValues: (user, fields) => [user.name, fields.date, fields.update],
  },
  flash_sale: {
    label: 'Flash Sale',
    templateName: 'flash_sale',
    adminFields: [
      { key: 'discount', label: 'Discount', placeholder: 'e.g. 50%' },
      { key: 'expiry', label: 'Valid Till', placeholder: 'e.g. 30 June 2026' },
    ],
    // {{1}} = name (auto), {{2}} = discount (admin), {{3}} = expiry (admin)
    buildBodyValues: (user, fields) => [user.name, fields.discount, fields.expiry],
  },
  festive_offer: {
    label: 'Festive Offer',
    templateName: 'festive_offer',
    adminFields: [
      { key: 'couponCode', label: 'Coupon Code', placeholder: 'e.g. FEST50' },
      { key: 'discount', label: 'Discount', placeholder: 'e.g. 50%' },
      { key: 'expiry', label: 'Valid Till', placeholder: 'e.g. 30 June 2026' },
    ],
    buildBodyValues: (user, fields) => [user.name, fields.couponCode, fields.discount, fields.expiry],
  },
  repair_reminder: {
    label: 'Repair Reminder',
    templateName: 'repair_reminder',
    adminFields: [
      { key: 'estimatedDate', label: 'Estimated Completion', placeholder: 'e.g. 28 June 2026' },
    ],
    buildBodyValues: (user, fields) => [user.name, fields.estimatedDate],
  },
};

exports.getBroadcastTypes = (req, res) => {
  const types = Object.entries(BROADCAST_TYPES).map(([key, val]) => ({
    key,
    label: val.label,
    adminFields: val.adminFields,
  }));
  return success(res, types);
};

exports.sendWhatsappBroadcast = async (req, res) => {
  try {
    const { broadcastType, fields = {} } = req.body;
    if (!broadcastType) return error(res, 'broadcastType is required', 400);
    const type = BROADCAST_TYPES[broadcastType];
    if (!type) return error(res, 'Invalid broadcastType', 400);
    // Validate all admin fields are provided
    const missing = type.adminFields.filter(f => !fields[f.key]?.trim());
    if (missing.length) return error(res, `Missing fields: ${missing.map(f => f.label).join(', ')}`, 400);
    const { sendBroadcast } = require('../utils/whatsapp');
    const users = await User.findAll({
      where: { role: 'CUSTOMER', status: 'active' },
      attributes: ['id', 'name', 'phone'],
    });
    const withPhone = users.filter(u => u.phone);
    await Promise.all(withPhone.map(u =>
      sendBroadcast(u.phone, type.templateName, type.buildBodyValues(u, fields))
    ));
    return success(res, { sent: withPhone.length, skipped: users.length - withPhone.length }, `Broadcast sent to ${withPhone.length} users`);
  } catch (err) { return error(res, err.message); }
};

// Offers
exports.getOffers = async (req, res) => {
  try {
    const offers = await Offer.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']],
    });
    return success(res, offers);
  } catch (err) { return error(res, err.message); }
};

exports.getAllOffers = async (req, res) => {
  try {
    const offers = await Offer.findAll({ order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return success(res, offers);
  } catch (err) { return error(res, err.message); }
};

exports.createOffer = async (req, res) => {
  try {
    const offer = await Offer.create(req.body);
    return success(res, offer, 'Offer created', 201);
  } catch (err) { return error(res, err.message); }
};

exports.updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByPk(req.params.id);
    if (!offer) return error(res, 'Offer not found', 404);
    await offer.update(req.body);
    return success(res, offer);
  } catch (err) { return error(res, err.message); }
};

exports.deleteOffer = async (req, res) => {
  try {
    await Offer.destroy({ where: { id: req.params.id } });
    return success(res, null, 'Offer deleted');
  } catch (err) { return error(res, err.message); }
};

// Settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await Setting.findAll();
    const map = {};
    settings.forEach(s => { map[s.key] = s.value; });
    return success(res, map);
  } catch (err) { return error(res, err.message); }
};

exports.getPublicSettings = async (req, res) => {
  try {
    const thresholdSetting = await Setting.findByPk('freeShippingThreshold');
    const chargeSetting = await Setting.findByPk('shippingCharge');
    return success(res, {
      freeShippingThreshold: thresholdSetting ? parseFloat(thresholdSetting.value) : 999,
      shippingCharge: chargeSetting ? parseFloat(chargeSetting.value) : 99
    });
  } catch (err) { return error(res, err.message); }
};

exports.updateSetting = async (req, res) => {
  try {
    const key = req.params.key;
    const { value } = req.body;
    if (!key) return error(res, 'Key is required', 400);
    const [setting] = await Setting.upsert({ key, value: String(value) });
    return success(res, setting, 'Setting updated');
  } catch (err) { return error(res, err.message); }
};
