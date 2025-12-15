const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { loginLimiter } = require('../middleware/rateLimit');

// Routes المصادقة
router.post('/login', loginLimiter, (req, res) => {
  authController.login(req, res);
});

router.post('/logout', (req, res) => {
  authController.logout(req, res);
});

module.exports = router;