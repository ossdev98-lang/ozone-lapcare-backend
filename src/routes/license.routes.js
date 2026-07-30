const router = require('express').Router();
const ctrl = require('../controllers/license.controller');
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth');

router.get('/admin/licenses', authenticate, authorize('ADMIN'), ctrl.getLicenses);
router.get('/admin/licenses/:id', authenticate, authorize('ADMIN'), ctrl.getLicense);
router.post('/admin/licenses', authenticate, authorize('ADMIN'), ctrl.createLicense);
router.put('/admin/licenses/:id', authenticate, authorize('ADMIN'), ctrl.updateLicense);
router.delete('/admin/licenses/:id', authenticate, authorize('ADMIN'), ctrl.deleteLicense);
router.post('/admin/licenses/:id/regenerate', authenticate, authorize('ADMIN'), ctrl.regenerateKey);

router.post('/licenses/verify', optionalAuth, ctrl.verifyLicense);
router.post('/licenses/activate', optionalAuth, ctrl.activateLicense);

module.exports = router;
