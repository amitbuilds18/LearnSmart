const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  isValidObjectId,
  validateCourseInput,
  validateLessonInput,
  escapeRegex,
} = require('../validators/validators');

const sortLessons = (courseDoc) => {
  if (!courseDoc || !Array.isArray(courseDoc.lessons)) return courseDoc;
  courseDoc.lessons.sort((a, b) => (a.order || 0) - (b.order || 0));
  return courseDoc;
};

const computeProgressPercent = (completedIds, totalLessons) => {
  if (!totalLessons || totalLessons <= 0) return 0;
  return Math.min(100, Math.round((completedIds.length / totalLessons) * 100));
};

// @desc    Get all courses (supports ?search=, ?category=, ?level=, ?sort=, ?page=, ?limit=)
// @route   GET /api/courses
// @access  Public
const getCourses = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const level = typeof req.query.level === 'string' ? req.query.level.trim() : '';
  const sortParam = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

  const filter = {};

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: safeRegex }, { description: safeRegex }];
  }

  if (category && category !== 'All' && COURSE_CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (level && level !== 'All' && COURSE_LEVELS.includes(level)) {
    filter.level = level;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    title: { title: 1 },
  };
  const sortOption = sortMap[sortParam] || sortMap.newest;

  const rawPage = Number.parseInt(req.query.page, 10);
  const rawLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 6;
  const skip = (page - 1) * limit;

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter).sort(sortOption).skip(skip).limit(limit),
  ]);

  courses.forEach(sortLessons);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    count: courses.length,
    total,
    page,
    limit,
    totalPages,
    courses,
  });
});

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid course ID.', 400);
  }

  const course = await Course.findById(id);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  sortLessons(course);

  res.status(200).json({
    success: true,
    course,
  });
});

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Admin only)
const createCourse = asyncHandler(async (req, res) => {
  const { errors, data } = validateCourseInput(req.body, { partial: false });
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  const course = await Course.create(data);

  res.status(201).json({
    success: true,
    message: 'Course created successfully.',
    course,
  });
});

// @desc    Update an existing course
// @route   PUT /api/courses/:id
// @access  Private (Admin only)
const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid course ID.', 400);
  }

  const { errors, data } = validateCourseInput(req.body, { partial: true });
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  const course = await Course.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  sortLessons(course);

  res.status(200).json({
    success: true,
    message: 'Course updated successfully.',
    course,
  });
});

// @desc    Delete a course and its associated enrollments
// @route   DELETE /api/courses/:id
// @access  Private (Admin only)
const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid course ID.', 400);
  }

  const course = await Course.findByIdAndDelete(id);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  // Clean up orphaned enrollment records referencing the deleted course
  await Enrollment.deleteMany({ course: id });

  res.status(200).json({
    success: true,
    message: 'Course deleted successfully.',
  });
});

// @desc    Add a lesson to a course
// @route   POST /api/courses/:id/lessons
// @access  Private (Admin only)
const addLesson = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid course ID.', 400);
  }

  const { errors, data } = validateLessonInput(req.body);
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  const course = await Course.findById(id);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  const nextOrder =
    data.order ||
    course.lessons.reduce((max, item) => Math.max(max, item.order || 0), 0) + 1;

  course.lessons.push({ ...data, order: nextOrder });
  sortLessons(course);
  await course.save();

  // Recompute existing enrollment progress since total lesson count changed
  const validLessonIds = new Set(course.lessons.map((l) => String(l._id)));
  const enrollments = await Enrollment.find({ course: id });
  await Promise.all(
    enrollments.map((enrollment) => {
      const validCompleted = (enrollment.completedLessons || []).filter((lid) =>
        validLessonIds.has(String(lid))
      );
      enrollment.completedLessons = validCompleted;
      enrollment.progressPercent = computeProgressPercent(validCompleted, course.lessons.length);
      return enrollment.save();
    })
  );

  res.status(201).json({
    success: true,
    message: 'Lesson added successfully.',
    course,
  });
});

// @desc    Delete a lesson from a course
// @route   DELETE /api/courses/:id/lessons/:lessonId
// @access  Private (Admin only)
const deleteLesson = asyncHandler(async (req, res) => {
  const { id, lessonId } = req.params;
  if (!isValidObjectId(id) || !isValidObjectId(lessonId)) {
    throw new AppError('Invalid course or lesson ID.', 400);
  }

  const course = await Course.findById(id);
  if (!course) {
    throw new AppError('Course not found.', 404);
  }

  const lesson = course.lessons.id(lessonId);
  if (!lesson) {
    throw new AppError('Lesson not found.', 404);
  }

  lesson.deleteOne();
  sortLessons(course);
  await course.save();

  // Clean deleted lessonId from student enrollments and recompute progress
  const validLessonIds = new Set(course.lessons.map((l) => String(l._id)));
  const enrollments = await Enrollment.find({ course: id });
  await Promise.all(
    enrollments.map((enrollment) => {
      const validCompleted = (enrollment.completedLessons || []).filter((lid) =>
        validLessonIds.has(String(lid))
      );
      enrollment.completedLessons = validCompleted;
      enrollment.progressPercent = computeProgressPercent(validCompleted, course.lessons.length);
      return enrollment.save();
    })
  );

  res.status(200).json({
    success: true,
    message: 'Lesson deleted successfully.',
    course,
  });
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  deleteLesson,
};
