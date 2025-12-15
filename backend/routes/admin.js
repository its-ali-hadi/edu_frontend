const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateAdmin, authenticateSuperAdmin } = require('../middleware/auth');
const { profileUpload } = require('../config/upload');

// Routes سوبر أدمن
router.get('/admins/list', authenticateSuperAdmin, adminController.getAdmins);
router.post('/admins/add', authenticateSuperAdmin, profileUpload.single('profile'), (req, res) => {
  adminController.addAdmin(req, res);
});

// Routes أدمن
router.post('/promo', authenticateAdmin, (req, res) => {
  adminController.createPromoCodes(req, res);
});

router.get('/promo', authenticateAdmin, (req, res) => {
  adminController.getPromoCodes(req, res);
});

router.patch('/promo/:id', authenticateAdmin, (req, res) => {
  adminController.updatePromoCode(req, res);
});

// إضافة أستاذ (بواسطة الأدمن)
router.post('/teachers/admin/add', authenticateAdmin, profileUpload.single('profile'), (req, res) => {
  adminController.addTeacher(req, res);
});

module.exports = router;