const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId } = require('../validators/validators');

const sortCourseLessons = (enrollment) => {
  if (enrollment?.course && Array.isArray(enrollment.course.lessons)) {
    enrollment.course.lessons.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  return enrollment;
};

// @desc    Enroll the logged-in student in a course (free enrollment)
// @route   POST /api/enrollments
// @access  Private (Student only)
const enrollInCourse = asyncHandler(async (req, res) => {
  const courseId = req.body.courseId || req.body.course;

  if (!courseId || !isValidObjectId(courseId)) {
    throw new AppError('A valid courseId is required.', 400);
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  const existingEnrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
  });

  if (existingEnrollment) {
    throw new AppError('You are already enrolled in this course.', 409);
  }

  // Note: unique compound index on { student: 1, course: 1 } also blocks race conditions
  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: courseId,
    enrollmentDate: new Date(),
    completedLessons: [],
    progressPercent: 0,
  });

  await enrollment.populate('course');
  sortCourseLessons(enrollment);

  res.status(201).json({
    success: true,
    message: 'Successfully enrolled in the course.',
    enrollment,
  });
});

// @desc    Get all enrollments for the logged-in student
// @route   GET /api/enrollments/my
// @access  Private (Student only)
const getMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate('course')
    .sort({ enrollmentDate: -1 });

  enrollments.forEach(sortCourseLessons);

  res.status(200).json({
    success: true,
    count: enrollments.length,
    enrollments,
  });
});

// @desc    Toggle a lesson's completion status and recompute progress on the server
// @route   PATCH /api/enrollments/:courseId/lessons/:lessonId/toggle
// @access  Private (Student only)
const toggleLessonProgress = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;

  if (!isValidObjectId(courseId) || !isValidObjectId(lessonId)) {
    throw new AppError('Invalid course or lesson ID.', 400);
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  const lessonExists = course.lessons.some((item) => String(item._id) === String(lessonId));
  if (!lessonExists) {
    throw new AppError('Lesson not found in this course.', 404);
  }

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
  });

  if (!enrollment) {
    throw new AppError('You must enroll in this course before tracking progress.', 403);
  }

  const currentIds = new Set((enrollment.completedLessons || []).map((id) => String(id)));
  let completed;
  if (currentIds.has(String(lessonId))) {
    currentIds.delete(String(lessonId));
    completed = false;
  } else {
    currentIds.add(String(lessonId));
    completed = true;
  }

  // Only count lesson IDs that currently exist on the course
  const validLessonIds = new Set(course.lessons.map((item) => String(item._id)));
  const updatedCompleted = [...currentIds].filter((id) => validLessonIds.has(id));
  const progressPercent =
    course.lessons.length > 0
      ? Math.min(100, Math.round((updatedCompleted.length / course.lessons.length) * 100))
      : 0;

  enrollment.completedLessons = updatedCompleted;
  enrollment.progressPercent = progressPercent;
  await enrollment.save();

  await enrollment.populate('course');
  sortCourseLessons(enrollment);

  res.status(200).json({
    success: true,
    message: completed ? 'Lesson marked as complete.' : 'Lesson marked as incomplete.',
    completed,
    enrollment,
  });
});

module.exports = { enrollInCourse, getMyEnrollments, toggleLessonProgress };
