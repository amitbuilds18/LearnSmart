const mongoose = require('mongoose');

const isValidOptionalHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      minlength: [3, 'Lesson title must be at least 3 characters'],
      maxlength: [120, 'Lesson title cannot exceed 120 characters'],
    },
    content: {
      type: String,
      required: [true, 'Lesson content is required'],
      trim: true,
      minlength: [10, 'Lesson content must be at least 10 characters'],
      maxlength: [5000, 'Lesson content cannot exceed 5000 characters'],
    },
    videoUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidOptionalHttpUrl,
        message: 'Video URL must be a valid http or https URL',
      },
    },
    duration: {
      type: String,
      trim: true,
      default: '10 min',
      maxlength: [40, 'Lesson duration cannot exceed 40 characters'],
    },
    order: {
      type: Number,
      default: 1,
      min: [1, 'Lesson order must be at least 1'],
    },
  },
  { _id: true }
);

const COURSE_CATEGORIES = [
  'Web Development',
  'DSA',
  'Database',
  'Cloud & DevOps',
  'UI/UX',
  'Other',
];

const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      minlength: [3, 'Course title must be at least 3 characters'],
      maxlength: [120, 'Course title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
      minlength: [10, 'Course description must be at least 10 characters'],
      maxlength: [2000, 'Course description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Course price is required'],
      min: [0, 'Course price cannot be negative'],
    },
    duration: {
      type: String,
      required: [true, 'Course duration is required'],
      trim: true,
      maxlength: [60, 'Course duration cannot exceed 60 characters'],
    },
    thumbnail: {
      type: String,
      required: [true, 'Course thumbnail URL is required'],
      trim: true,
      validate: {
        validator: (value) => {
          try {
            const parsed = new URL(value);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Thumbnail must be a valid http or https URL',
      },
    },
    category: {
      type: String,
      enum: {
        values: COURSE_CATEGORIES,
        message: 'Invalid course category',
      },
      default: 'Web Development',
      trim: true,
    },
    level: {
      type: String,
      enum: {
        values: COURSE_LEVELS,
        message: 'Invalid course level',
      },
      default: 'Beginner',
      trim: true,
    },
    lessons: {
      type: [lessonSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

courseSchema.index({ category: 1, createdAt: -1 });

const Course = mongoose.model('Course', courseSchema);

Course.CATEGORIES = COURSE_CATEGORIES;
Course.LEVELS = COURSE_LEVELS;

module.exports = Course;
