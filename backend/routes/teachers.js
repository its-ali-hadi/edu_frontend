const express = require('express');
const router = express.Router();
const teachersController = require('../controllers/teachersController');
const { authenticateToken, authenticateAdmin } = require('../middleware/auth');
const { profileUpload } = require('../config/upload');

// Routes العامة
router.get('/', teachersController.getAllTeachers);
router.get('/:id', teachersController.getTeacherById);
router.get('/:id/courses', teachersController.getTeacherCourses);

// Routes محمية
router.post('/', teachersController.createTeacher);
router.put('/:id', teachersController.updateTeacher);
router.delete('/:id', teachersController.deleteTeacher);

// Routes الأدمن
router.post('/admin/add', authenticateAdmin, profileUpload.single('profile'), (req, res) => {
  teachersController.addTeacher(req, res);
});
// تحديث الصورة الشخصية للأستاذ
router.post('/:id/profile', authenticateToken, profileUpload.single('profile'), teachersController.editTeacherAvatar);

module.exports = router;