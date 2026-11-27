const router = require('express').Router();
const ctrl = require('../controllers/category.controller');
const misc = require('../controllers/misc.controller');
const cartCtrl = require('../controllers/cart.controller');
const orderCtrl = require('../controllers/order.controller');
const adCtrl = require('../controllers/ad.controller');
const heroBannerCtrl = require('../controllers/heroBanner.controller');
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');

// Categories
router.get('/categories', ctrl.getCategories);
router.get('/categories/:slug', ctrl.getCategory);
router.post('/categories', authenticate, authorize('ADMIN'), upload.single('image'), ctrl.createCategory);
router.put('/categories/:id', authenticate, authorize('ADMIN'), upload.single('image'), ctrl.updateCategory);
router.delete('/categories/:id', authenticate, authorize('ADMIN'), ctrl.deleteCategory);
router.post('/categories/:id/deactivate', authenticate, authorize('ADMIN'), ctrl.deactivateCategory);
router.post('/categories/:id/activate', authenticate, authorize('ADMIN'), ctrl.activateCategory);

// Brands
router.get('/brands', ctrl.getBrands);
router.get('/brands/:slug', ctrl.getBrand);
router.post('/brands', authenticate, authorize('ADMIN'), upload.single('logo'), ctrl.createBrand);
router.put('/brands/:id', authenticate, authorize('ADMIN'), upload.single('logo'), ctrl.updateBrand);
router.delete('/brands/:id', authenticate, authorize('ADMIN'), ctrl.deleteBrand);

// Cart
router.get('/cart', authenticate, cartCtrl.getCart);
router.post('/cart', authenticate, cartCtrl.addToCart);
router.put('/cart/:itemId', authenticate, cartCtrl.updateCartItem);
router.post('/cart/coupon', authenticate, cartCtrl.applyCoupon);
router.delete('/cart/coupon', authenticate, cartCtrl.removeCoupon);
router.delete('/cart/:itemId', authenticate, cartCtrl.removeFromCart);
router.delete('/cart', authenticate, cartCtrl.clearCart);
router.post('/cart/merge', authenticate, cartCtrl.mergeGuestCart);

// Orders
router.post('/orders', authenticate, orderCtrl.createOrder);
router.post('/orders/verify-payment', authenticate, orderCtrl.verifyPayment);
router.get('/orders', authenticate, orderCtrl.getMyOrders);
router.get('/orders/:id', authenticate, orderCtrl.getOrder);
router.put('/orders/:id/cancel', authenticate, orderCtrl.cancelOrder);

// Admin Orders
router.get('/admin/orders', authenticate, authorize('ADMIN'), orderCtrl.getAllOrders);
router.post('/admin/orders', authenticate, authorize('ADMIN'), orderCtrl.createManualOrder);
router.put('/admin/orders/:id', authenticate, authorize('ADMIN'), orderCtrl.updateOrder);
router.put('/admin/orders/:id/status', authenticate, authorize('ADMIN'), orderCtrl.updateOrderStatus);

// Reviews
router.post('/reviews', authenticate, misc.createReview);
router.get('/reviews/:productId', misc.getProductReviews);
router.get('/admin/reviews', authenticate, authorize('ADMIN'), misc.getAllReviews);
router.put('/admin/reviews/:id', authenticate, authorize('ADMIN'), misc.updateReview);

// Wishlist
router.get('/wishlist', authenticate, misc.getWishlist);
router.post('/wishlist', authenticate, misc.toggleWishlist);

// Addresses
router.get('/addresses', authenticate, misc.getAddresses);
router.post('/addresses', authenticate, misc.createAddress);
router.put('/addresses/:id', authenticate, misc.updateAddress);
router.delete('/addresses/:id', authenticate, misc.deleteAddress);

// Coupons
router.post('/coupons/validate', authenticate, misc.validateCoupon);
router.get('/admin/coupons', authenticate, authorize('ADMIN'), misc.getCoupons);
router.post('/admin/coupons', authenticate, authorize('ADMIN'), misc.createCoupon);
router.put('/admin/coupons/:id', authenticate, authorize('ADMIN'), misc.updateCoupon);
router.delete('/admin/coupons/:id', authenticate, authorize('ADMIN'), misc.deleteCoupon);

// Repair Services
router.get('/repair-services', misc.getRepairServices);
router.post('/repair-bookings', optionalAuth, misc.createRepairBooking);
router.post('/repair-bookings/merge', authenticate, misc.mergeRepairBookings);
router.get('/repair-bookings/my', authenticate, misc.getMyRepairBookings);
router.post('/repair-bookings/:id/payment/create-order', authenticate, misc.createRepairPaymentOrder);
router.post('/repair-bookings/:id/payment/verify', authenticate, misc.verifyRepairPayment);
router.get('/admin/repair-bookings', authenticate, authorize('ADMIN'), misc.getAllRepairBookings);
router.put('/admin/repair-bookings/:id', authenticate, authorize('ADMIN'), misc.updateRepairBooking);

// Offers
router.get('/offers', misc.getOffers);
router.get('/admin/offers', authenticate, authorize('ADMIN'), misc.getAllOffers);
router.post('/admin/offers', authenticate, authorize('ADMIN'), misc.createOffer);
router.put('/admin/offers/:id', authenticate, authorize('ADMIN'), misc.updateOffer);
router.delete('/admin/offers/:id', authenticate, authorize('ADMIN'), misc.deleteOffer);

// Notifications
router.get('/notifications', authenticate, misc.getNotifications);
router.put('/notifications/:id/read', authenticate, misc.markNotificationRead);

// Admin Dashboard
router.get('/admin/dashboard', authenticate, authorize('ADMIN'), misc.getDashboardStats);
router.get('/admin/users', authenticate, authorize('ADMIN'), misc.getUsers);
router.put('/admin/users/:id/status', authenticate, authorize('ADMIN'), misc.updateUserStatus);
router.post('/admin/whatsapp/broadcast', authenticate, authorize('ADMIN'), misc.sendWhatsappBroadcast);
router.get('/admin/whatsapp/broadcast-types', authenticate, authorize('ADMIN'), misc.getBroadcastTypes);

// Hero Banners
router.get('/hero-banners', heroBannerCtrl.getActiveHeroBanners);
router.get('/admin/hero-banners', authenticate, authorize('ADMIN'), heroBannerCtrl.getAllHeroBanners);
router.post('/admin/hero-banners', authenticate, authorize('ADMIN'), upload.single('image'), heroBannerCtrl.createHeroBanner);
router.put('/admin/hero-banners/:id', authenticate, authorize('ADMIN'), upload.single('image'), heroBannerCtrl.updateHeroBanner);
router.delete('/admin/hero-banners/:id', authenticate, authorize('ADMIN'), heroBannerCtrl.deleteHeroBanner);

// Ads
router.get('/ads', adCtrl.getAds);
router.get('/admin/ads', authenticate, authorize('ADMIN'), adCtrl.getAllAds);
router.post('/admin/ads', authenticate, authorize('ADMIN'), upload.single('image'), adCtrl.createAd);
router.put('/admin/ads/:id', authenticate, authorize('ADMIN'), upload.single('image'), adCtrl.updateAd);
router.delete('/admin/ads/:id', authenticate, authorize('ADMIN'), adCtrl.deleteAd);

// Settings
router.get('/settings/public', misc.getPublicSettings);
router.get('/admin/settings', authenticate, authorize('ADMIN'), misc.getSettings);
router.put('/admin/settings/:key', authenticate, authorize('ADMIN'), misc.updateSetting);

module.exports = router;
