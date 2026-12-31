import { useEffect, useState } from 'react';
import { BookOpen, Clock, Loader2, Plus, Trash2, Video, X } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import ErrorAlert from './ErrorAlert';

const INITIAL_LESSON = {
  title: '',
  duration: '10 min',
  videoUrl: '',
  content: '',
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function ManageLessonsModal({ isOpen, course, onClose, onCourseUpdated }) {
  const [form, setForm] = useState(INITIAL_LESSON);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deletingLessonId, setDeletingLessonId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(INITIAL_LESSON);
      setFieldErrors({});
      setError('');
    }
  }, [isOpen, course?._id]);

  useEffect(() => {
    if (!isOpen || submitting || deletingLessonId) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, deletingLessonId, onClose]);

  if (!isOpen || !course) return null;

  const lessons = [...(course.lessons || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setError('');

    const title = form.title.trim();
    const content = form.content.trim();
    const duration = form.duration.trim() || '10 min';
    const videoUrl = form.videoUrl.trim();

    const nextErrors = {};
    if (title.length < 3 || title.length > 120) {
      nextErrors.title = 'Lesson title must be between 3 and 120 characters.';
    }
    if (content.length < 10 || content.length > 5000) {
      nextErrors.content = 'Lesson notes must be between 10 and 5000 characters.';
    }
    if (videoUrl && !isValidHttpUrl(videoUrl)) {
      nextErrors.videoUrl = 'Video URL must start with http:// or https://.';
    }
    if (duration.length > 40) {
      nextErrors.duration = 'Duration cannot exceed 40 characters.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/courses/${course._id}/lessons`, {
        title,
        duration,
        videoUrl,
        content,
      });
      onCourseUpdated?.(data.course, `Added lesson "${title}".`);
      setForm(INITIAL_LESSON);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add lesson.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLesson = async (lesson) => {
    setDeletingLessonId(lesson._id);
    setError('');
    try {
      const { data } = await api.delete(`/courses/${course._id}/lessons/${lesson._id}`);
      onCourseUpdated?.(data.course, `Deleted lesson "${lesson.title}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete lesson.'));
    } finally {
      setDeletingLessonId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting && !deletingLessonId) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lessons-modal-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id="lessons-modal-title" className="text-lg font-bold text-slate-900">
              Manage Lessons
            </h2>
            <p className="truncate text-xs text-slate-600">{course.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting || Boolean(deletingLessonId)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:opacity-50"
            aria-label="Close lessons modal"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <ErrorAlert message={error} onDismiss={() => setError('')} />

          {/* Existing Lessons */}
          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <BookOpen className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              Current Lessons ({lessons.length})
            </h3>

            {lessons.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                No lessons yet. Add your first lesson below so students can track progress.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {lessons.map((lesson, idx) => (
                  <li
                    key={lesson._id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-slate-900">
                        {idx + 1}. {lesson.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
                          {lesson.duration || '10 min'}
                        </span>
                        {lesson.videoUrl && (
                          <span className="inline-flex items-center gap-1 text-[#2563EB]">
                            <Video className="h-3.5 w-3.5" aria-hidden="true" />
                            Video attached
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson)}
                      disabled={deletingLessonId === lesson._id || submitting}
                      aria-label={`Delete lesson ${lesson.title}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50"
                    >
                      {deletingLessonId === lesson._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Add New Lesson Form */}
          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Plus className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
              Add New Lesson
            </h3>

            <form onSubmit={handleAddLesson} noValidate className="space-y-3.5">
              <div className="grid gap-3.5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="lesson-title" className="mb-1 block text-xs font-medium text-slate-700">
                    Lesson Title
                  </label>
                  <input
                    id="lesson-title"
                    name="title"
                    type="text"
                    value={form.title}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.title)}
                    placeholder="e.g. Setting up Express Server"
                    className={`input-field ${fieldErrors.title ? 'input-error' : ''}`}
                  />
                  {fieldErrors.title && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                      {fieldErrors.title}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="lesson-duration" className="mb-1 block text-xs font-medium text-slate-700">
                    Duration
                  </label>
                  <input
                    id="lesson-duration"
                    name="duration"
                    type="text"
                    value={form.duration}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.duration)}
                    placeholder="15 min"
                    className={`input-field ${fieldErrors.duration ? 'input-error' : ''}`}
                  />
                  {fieldErrors.duration && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                      {fieldErrors.duration}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="lesson-video" className="mb-1 block text-xs font-medium text-slate-700">
                  Video URL <span className="font-normal text-slate-500">(optional — YouTube or link)</span>
                </label>
                <input
                  id="lesson-video"
                  name="videoUrl"
                  type="url"
                  value={form.videoUrl}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.videoUrl)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={`input-field ${fieldErrors.videoUrl ? 'input-error' : ''}`}
                />
                {fieldErrors.videoUrl && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.videoUrl}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lesson-content" className="mb-1 block text-xs font-medium text-slate-700">
                  Lesson Notes / Content
                </label>
                <textarea
                  id="lesson-content"
                  name="content"
                  rows={3}
                  value={form.content}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.content)}
                  placeholder="Summarize the key concepts students should learn in this lesson..."
                  className={`input-field resize-y ${fieldErrors.content ? 'input-error' : ''}`}
                />
                {fieldErrors.content && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.content}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting || Boolean(deletingLessonId)}
                  className="btn-outline w-full sm:w-auto"
                >
                  Done
                </button>
                <button
                  type="submit"
                  disabled={submitting || Boolean(deletingLessonId)}
                  className="btn-secondary w-full sm:w-auto"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {submitting ? 'Adding...' : 'Add Lesson'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
