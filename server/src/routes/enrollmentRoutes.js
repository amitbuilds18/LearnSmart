const express = require('express');
const {
  enrollInCourse,
  getMyEnrollments,
  toggleLessonProgress,
} = require('../controllers/enrollmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('student'));

router.post('/', enrollInCourse);
router.get('/my', getMyEnrollments);
router.patch('/:courseId/lessons/:lessonId/toggle', toggleLessonProgress);

module.exports = router;
