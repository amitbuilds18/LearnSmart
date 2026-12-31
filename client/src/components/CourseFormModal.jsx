import { useEffect, useState } from 'react';
import { ImageOff, Loader2, X } from 'lucide-react';
import ErrorAlert from './ErrorAlert';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '../constants/courseOptions';

const INITIAL_FORM = {
  title: '',
  description: '',
  price: '0',
  duration: '',
  thumbnail: '',
  category: 'Web Development',
  level: 'Beginner',
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function CourseFormModal({
  isOpen,
  mode = 'create',
  initialCourse = null,
  submitting = false,
  error = '',
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialCourse) {
        setForm({
          title: initialCourse.title || '',
          description: initialCourse.description || '',
          price: String(initialCourse.price ?? 0),
          duration: initialCourse.duration || '',
          thumbnail: initialCourse.thumbnail || '',
          category: initialCourse.category || 'Web Development',
          level: initialCourse.level || 'Beginner',
        });
      } else {
        setForm(INITIAL_FORM);
      }
      setFieldErrors({});
      setPreviewFailed(false);
    }
  }, [isOpen, mode, initialCourse]);

  useEffect(() => {
    if (!isOpen || submitting) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'thumbnail') {
      setPreviewFailed(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const title = form.title.trim();
    const description = form.description.trim();
    const rawPrice = form.price;
    const price = Number(rawPrice);
    const duration = form.duration.trim();
    const thumbnail = form.thumbnail.trim();

    const nextErrors = {};
    if (title.length < 3 || title.length > 120) {
      nextErrors.title = 'Title must be between 3 and 120 characters.';
    }
    if (description.length < 10 || description.length > 2000) {
      nextErrors.description = 'Description must be between 10 and 2000 characters.';
    }
    if (rawPrice === '' || Number.isNaN(price) || price < 0) {
      nextErrors.price = 'Price must be 0 or a positive number.';
    }
    if (!duration || duration.length > 60) {
      nextErrors.duration = 'Duration is required (e.g., 8 Weeks).';
    }
    if (!isValidHttpUrl(thumbnail)) {
      nextErrors.thumbnail = 'Enter a valid URL starting with http:// or https://.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      title,
      description,
      price,
      duration,
      thumbnail,
      category: form.category,
      level: form.level,
    });
  };

  const trimmedThumbnail = form.thumbnail.trim();
  const showPreview = isValidHttpUrl(trimmedThumbnail);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-modal-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 id="course-modal-title" className="text-lg font-bold text-slate-900">
              {mode === 'edit' ? 'Edit Course' : 'Add New Course'}
            </h2>
            <p className="text-xs text-slate-600">
              Students can enroll in every course for free.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:opacity-50"
            aria-label="Close course form"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5 sm:p-6">
          <ErrorAlert message={error} />

          <div>
            <label htmlFor="course-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Course Title
            </label>
            <input
              id="course-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'course-title-error' : undefined}
              placeholder="e.g. Full-Stack MERN Bootcamp"
              className={`input-field ${fieldErrors.title ? 'input-error' : ''}`}
            />
            {fieldErrors.title && (
              <p id="course-title-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="course-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="course-description"
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? 'course-description-error' : undefined}
              placeholder="Describe what students will learn in this course..."
              className={`input-field resize-y ${fieldErrors.description ? 'input-error' : ''}`}
            />
            {fieldErrors.description && (
              <p
                id="course-description-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="course-price" className="mb-1.5 block text-sm font-medium text-slate-700">
                Listed Price (INR)
              </label>
              <input
                id="course-price"
                name="price"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.price)}
                aria-describedby={fieldErrors.price ? 'course-price-error' : 'course-price-hint'}
                className={`input-field ${fieldErrors.price ? 'input-error' : ''}`}
              />
              {fieldErrors.price ? (
                <p id="course-price-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.price}
                </p>
              ) : (
                <p id="course-price-hint" className="mt-1 text-xs text-slate-500">
                  Use 0 for free listed value.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="course-duration"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Duration
              </label>
              <input
                id="course-duration"
                name="duration"
                type="text"
                value={form.duration}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.duration)}
                aria-describedby={fieldErrors.duration ? 'course-duration-error' : undefined}
                placeholder="e.g. 8 Weeks"
                className={`input-field ${fieldErrors.duration ? 'input-error' : ''}`}
              />
              {fieldErrors.duration && (
                <p
                  id="course-duration-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600"
                >
                  {fieldErrors.duration}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="course-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="course-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="input-field"
              >
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course-level" className="mb-1.5 block text-sm font-medium text-slate-700">
                Difficulty Level
              </label>
              <select
                id="course-level"
                name="level"
                value={form.level}
                onChange={handleChange}
                className="input-field"
              >
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="course-thumbnail"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Thumbnail Image URL
            </label>
            <input
              id="course-thumbnail"
              name="thumbnail"
              type="url"
              value={form.thumbnail}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.thumbnail)}
              aria-describedby={fieldErrors.thumbnail ? 'course-thumbnail-error' : undefined}
              placeholder="https://images.unsplash.com/..."
              className={`input-field ${fieldErrors.thumbnail ? 'input-error' : ''}`}
            />
            {fieldErrors.thumbnail && (
              <p
                id="course-thumbnail-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {fieldErrors.thumbnail}
              </p>
            )}

            {/* Live Thumbnail Preview */}
            {showPreview && (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {previewFailed ? (
                  <div className="flex items-center gap-2 px-3.5 py-3 text-xs font-medium text-amber-700">
                    <ImageOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Preview unavailable — double-check that this URL points to a public image.
                  </div>
                ) : (
                  <img
                    src={trimmedThumbnail}
                    alt="Course thumbnail preview"
                    onError={() => setPreviewFailed(true)}
                    className="aspect-[16/9] max-h-40 w-full object-cover"
                  />
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline w-full sm:w-auto"
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn-secondary w-full sm:w-auto" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting
                ? mode === 'edit'
                  ? 'Saving...'
                  : 'Creating...'
                : mode === 'edit'
                ? 'Save Changes'
                : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
