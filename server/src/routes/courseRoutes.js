const express = require('express');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  deleteLesson,
} = require('../controllers/courseController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getCourses)
  .post(protect, authorizeRoles('admin'), createCourse);

router.route('/:id')
  .get(getCourseById)
  .put(protect, authorizeRoles('admin'), updateCourse)
  .delete(protect, authorizeRoles('admin'), deleteCourse);

router.post('/:id/lessons', protect, authorizeRoles('admin'), addLesson);
router.delete('/:id/lessons/:lessonId', protect, authorizeRoles('admin'), deleteLesson);

module.exports = router;
