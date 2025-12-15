const express = require('express');
const router = express.Router();
const coursesController = require('../controllers/coursesController');
const { authenticateToken } = require('../middleware/auth');
const { courseUpload, videoUpload } = require('../config/upload');

// استيراد الـ limits
const { contentCreationLimiter } = require('../middleware/rateLimit');
const { 
  videoUploadLimits, 
  courseThumbLimits, 
  fileUploadSecurity 
} = require('../middleware/uploadLimits');

// Routes العامة
router.get('/', coursesController.getAllCourses);
router.get('/:id', coursesController.getCourseById);
router.get('/:courseId/videos', coursesController.getAllCourseVideos);

// Routes محمية
router.post('/', authenticateToken, contentCreationLimiter, coursesController.createCourse);

// رفع صورة الكورس
router.post('/:id/thumb', 
  authenticateToken, 
  courseThumbLimits,
  courseUpload.single('thumb'), 
  fileUploadSecurity,
  (req, res) => {
    coursesController.updateCourseThumb(req, res);
  }
);

// رفع فيديو للكورس
router.post('/:courseId/videos', 
  authenticateToken, 
  contentCreationLimiter,
  videoUploadLimits,
  videoUpload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), 
  fileUploadSecurity,
  (req, res) => {
    coursesController.addVideoToCourse(req, res);
  }
);

router.delete('/:id', authenticateToken, coursesController.deleteCourse);

module.exports = router;