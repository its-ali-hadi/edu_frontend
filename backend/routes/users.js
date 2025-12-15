const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { authenticateToken } = require('../middleware/auth');
const { profileUpload } = require('../config/upload');

// استيراد الـ rate limits و upload limits
const { studentLimiter, promoCodeLimiter } = require('../middleware/rateLimit');
const {
  profileImageLimits,
  fileUploadSecurity
} = require('../middleware/uploadLimits');

// Routes العامة
router.get('/:id', usersController.getUserById);

// Routes التسجيل
router.post('/register', profileUpload.single('profile'), usersController.register);

// Routes محمية
router.get('/:id/courses', authenticateToken, studentLimiter, usersController.getUserCourses);
router.post('/:id/courses', authenticateToken, studentLimiter, usersController.addUserCourse);

// رفع الصورة الشخصية (مع كل الحمايات)
router.post('/:id/profile',
  authenticateToken,
  profileImageLimits,
  profileUpload.single('profile'),
  fileUploadSecurity,
  (req, res) => {
    usersController.updateProfileImage(req, res);
  }
);

// الاشتراك بكود برومو (مع rate limit)
router.post('/:id/courses/subscribe',
  authenticateToken,
  promoCodeLimiter,
  (req, res) => {
    usersController.addUserCourse(req, res);
  }
);

router.delete('/:id', authenticateToken, usersController.deleteUser);

module.exports = router;