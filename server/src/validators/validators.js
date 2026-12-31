const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COURSE_CATEGORIES = [
  'Web Development',
  'DSA',
  'Database',
  'Cloud & DevOps',
  'UI/UX',
  'Other',
];

const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const isValidHttpUrl = (value) => {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateRegisterInput = (body = {}) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 80) {
    errors.push('Name must be between 2 and 80 characters');
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }
  if (password.length < 6 || password.length > 72) {
    errors.push('Password must be between 6 and 72 characters');
  }

  return { errors, data: { name, email, password } };
};

const validateLoginInput = (body = {}) => {
  const errors = [];
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }
  if (!password) {
    errors.push('Password is required');
  }

  return { errors, data: { email, password } };
};

const validateCourseInput = (body = {}, { partial = false } = {}) => {
  const errors = [];
  const data = {};

  const hasField = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || hasField('title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 3 || title.length > 120) {
      errors.push('Title must be between 3 and 120 characters');
    } else {
      data.title = title;
    }
  }

  if (!partial || hasField('description')) {
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (description.length < 10 || description.length > 2000) {
      errors.push('Description must be between 10 and 2000 characters');
    } else {
      data.description = description;
    }
  }

  if (!partial || hasField('price')) {
    const rawPrice = body.price;
    const price = Number(rawPrice);
    if (rawPrice === '' || rawPrice === null || rawPrice === undefined || Number.isNaN(price) || price < 0) {
      errors.push('Price must be a non-negative number');
    } else {
      data.price = price;
    }
  }

  if (!partial || hasField('duration')) {
    const duration = typeof body.duration === 'string' ? body.duration.trim() : '';
    if (!duration || duration.length > 60) {
      errors.push('Duration is required and cannot exceed 60 characters');
    } else {
      data.duration = duration;
    }
  }

  if (!partial || hasField('thumbnail')) {
    const thumbnail = typeof body.thumbnail === 'string' ? body.thumbnail.trim() : '';
    if (!isValidHttpUrl(thumbnail)) {
      errors.push('Thumbnail must be a valid http or https URL');
    } else {
      data.thumbnail = thumbnail;
    }
  }

  if (hasField('category') && body.category !== undefined && body.category !== '') {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!COURSE_CATEGORIES.includes(category)) {
      errors.push(`Category must be one of: ${COURSE_CATEGORIES.join(', ')}`);
    } else {
      data.category = category;
    }
  }

  if (hasField('level') && body.level !== undefined && body.level !== '') {
    const level = typeof body.level === 'string' ? body.level.trim() : '';
    if (!COURSE_LEVELS.includes(level)) {
      errors.push(`Level must be one of: ${COURSE_LEVELS.join(', ')}`);
    } else {
      data.level = level;
    }
  }

  if (partial && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Please provide at least one valid field to update');
  }

  return { errors, data };
};

const validateLessonInput = (body = {}) => {
  const errors = [];
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const videoUrl = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';
  const duration = typeof body.duration === 'string' && body.duration.trim()
    ? body.duration.trim()
    : '10 min';

  if (title.length < 3 || title.length > 120) {
    errors.push('Lesson title must be between 3 and 120 characters');
  }
  if (content.length < 10 || content.length > 5000) {
    errors.push('Lesson content must be between 10 and 5000 characters');
  }
  if (videoUrl && !isValidHttpUrl(videoUrl)) {
    errors.push('Video URL must be a valid http or https URL');
  }
  if (duration.length > 40) {
    errors.push('Lesson duration cannot exceed 40 characters');
  }

  const data = { title, content, videoUrl, duration };

  if (body.order !== undefined && body.order !== '' && body.order !== null) {
    const order = Number(body.order);
    if (!Number.isInteger(order) || order < 1) {
      errors.push('Lesson order must be a positive integer');
    } else {
      data.order = order;
    }
  }

  return { errors, data };
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  isValidObjectId,
  validateRegisterInput,
  validateLoginInput,
  validateCourseInput,
  validateLessonInput,
  escapeRegex,
};
