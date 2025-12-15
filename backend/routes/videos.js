const express = require('express');
const router = express.Router();
const videosController = require('../controllers/videosController');
const { authenticateToken } = require('../middleware/auth');

// Routes العامة
router.get('/:id', videosController.getVideoById);
router.get('/:id/stream', videosController.streamVideo);

// Routes محمية
router.get('/:id/liked', authenticateToken, videosController.checkLike);
router.post('/:id/like', authenticateToken, videosController.toggleLike);
router.delete('/:id', videosController.deleteVideo);

module.exports = router;