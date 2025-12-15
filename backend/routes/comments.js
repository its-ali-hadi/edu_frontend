const express = require('express');
const router = express.Router();
const commentsController = require('../controllers/commentsController');
const { authenticateToken } = require('../middleware/auth');

// قائمة تعليقات فيديو محدد (عام)
router.get('/videos/:id/comments', commentsController.listByVideo);

// إضافة تعليق (يتطلب تسجيل دخول)
router.post('/videos/:id/comments', authenticateToken, commentsController.add);

// تعديل تعليق (مالك/أدمن)
router.put('/comments/:commentId', authenticateToken, commentsController.update);

// حذف تعليق (مالك/أدمن)
router.delete('/comments/:commentId', authenticateToken, commentsController.remove);

module.exports = router;


