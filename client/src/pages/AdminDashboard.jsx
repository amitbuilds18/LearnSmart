import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import CourseFormModal from '../components/CourseFormModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import ManageLessonsModal from '../components/ManageLessonsModal';
import ErrorAlert from '../components/ErrorAlert';

const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80';

function AdminCoursesSkeleton() {
  return (
    <div role="status" aria-label="Loading courses" className="space-y-3">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          aria-hidden="true"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <div className="h-12 w-20 shrink-0 animate-pulse rounded-lg bg-slate-200" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="hidden h-8 w-24 animate-pulse rounded-lg bg-slate-100 sm:block" />
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingCourse, setEditingCourse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete confirmation modal state
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Manage lessons modal state
  const [lessonsCourse, setLessonsCourse] = useState(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/courses', { params: { limit: 50 } });
      setCourses(data.courses || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load courses.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingCourse(null);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setModalMode('edit');
    setEditingCourse(course);
    setModalError('');
    setModalOpen(true);
  };

  const handleSaveCourse = async (payload) => {
    setSubmitting(true);
    setModalError('');
    setFeedback('');

    try {
      if (modalMode === 'edit' && editingCourse) {
        const { data } = await api.put(`/courses/${editingCourse._id}`, payload);
        setCourses((prev) =>
          prev.map((item) => (item._id === editingCourse._id ? data.course : item))
        );
        setFeedback(`Updated "${data.course.title}" successfully.`);
      } else {
        const { data } = await api.post('/courses', payload);
        setCourses((prev) => [data.course, ...prev]);
        setFeedback(`Created "${data.course.title}" successfully.`);
      }
      setModalOpen(false);
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save course.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;

    setDeleting(true);
    setError('');
    setFeedback('');

    try {
      await api.delete(`/courses/${courseToDelete._id}`);
      setCourses((prev) => prev.filter((item) => item._id !== courseToDelete._id));
      setFeedback(`Deleted "${courseToDelete.title}".`);
      setCourseToDelete(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete course.'));
      setCourseToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const freeCount = courses.filter((c) => Number(c.price) === 0).length;

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Add, edit, view, and manage LearnSmart courses."
      onAddCourse={openCreateModal}
      actions={
        <button type="button" onClick={openCreateModal} className="btn-secondary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Course
        </button>
      }
    >
      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-600">Total Courses</p>
            <p className="text-2xl font-extrabold text-slate-900" aria-live="polite">
              {loading ? '—' : courses.length}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-[#7C3AED]">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-600">Listed as ₹0 (Free)</p>
            <p className="text-2xl font-extrabold text-slate-900" aria-live="polite">
              {loading ? '—' : freeCount}
            </p>
          </div>
        </div>
      </div>

      {/* Dismissible Success Banner */}
      {feedback && (
        <div
          role="status"
          className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="break-words">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="rounded-md p-1 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            aria-label="Dismiss success message"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5">
          <ErrorAlert message={error} onRetry={fetchCourses} onDismiss={() => setError('')} />
        </div>
      )}

      {loading ? (
        <AdminCoursesSkeleton />
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-[#7C3AED]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No courses created yet</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-600">
            Click &ldquo;Add Course&rdquo; to publish your first course on LearnSmart.
          </p>
          <button type="button" onClick={openCreateModal} className="btn-secondary mt-5">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add First Course
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (zero horizontal scroll at 360px) */}
          <div className="space-y-4 md:hidden">
            {courses.map((course) => (
              <article
                key={course._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex gap-3.5 p-4">
                  <img
                    src={course.thumbnail || FALLBACK_THUMBNAIL}
                    alt={course.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_THUMBNAIL;
                    }}
                    className="h-16 w-24 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 break-words text-sm font-bold text-slate-900">
                      {course.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-slate-600">{course.duration}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          Number(course.price) === 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-blue-50 text-[#2563EB]'
                        }`}
                      >
                        {Number(course.price) === 0 ? 'Free' : `₹${course.price}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 divide-x divide-slate-100 border-t border-slate-100 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setLessonsCourse(course)}
                    className="flex items-center justify-center gap-1 py-2.5 text-[#7C3AED] transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C3AED]"
                  >
                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                    Lessons
                  </button>
                  <Link
                    to={`/courses/${course._id}`}
                    className="flex items-center justify-center gap-1 py-2.5 text-slate-700 transition hover:bg-slate-50 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEditModal(course)}
                    className="flex items-center justify-center gap-1 py-2.5 text-slate-700 transition hover:bg-blue-50 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseToDelete(course)}
                    className="flex items-center justify-center gap-1 py-2.5 text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="w-[46%] px-5 py-3.5">Course</th>
                  <th className="w-[14%] px-4 py-3.5">Duration</th>
                  <th className="w-[14%] px-4 py-3.5">Lessons</th>
                  <th className="w-[26%] px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => (
                  <tr key={course._id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <img
                          src={course.thumbnail || FALLBACK_THUMBNAIL}
                          alt={course.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_THUMBNAIL;
                          }}
                          className="h-12 w-20 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{course.title}</p>
                          <p className="truncate text-xs text-slate-600">{course.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="truncate px-4 py-4 font-medium text-slate-700">
                      {course.duration}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-[#7C3AED]">
                        {course.lessons?.length || 0}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setLessonsCourse(course)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-violet-50 hover:text-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
                          aria-label={`Manage lessons for ${course.title}`}
                          title="Manage lessons"
                        >
                          <ListChecks className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <Link
                          to={`/courses/${course._id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                          aria-label={`View ${course.title}`}
                          title="View course"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(course)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-blue-50 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                          aria-label={`Edit ${course.title}`}
                          title="Edit course"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCourseToDelete(course)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                          aria-label={`Delete ${course.title}`}
                          title="Delete course"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <CourseFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialCourse={editingCourse}
        submitting={submitting}
        error={modalError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveCourse}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(courseToDelete)}
        courseTitle={courseToDelete?.title || ''}
        deleting={deleting}
        onCancel={() => setCourseToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ManageLessonsModal
        isOpen={Boolean(lessonsCourse)}
        course={lessonsCourse}
        onClose={() => setLessonsCourse(null)}
        onCourseUpdated={(updatedCourse, message) => {
          setCourses((prev) =>
            prev.map((item) => (item._id === updatedCourse._id ? updatedCourse : item))
          );
          setLessonsCourse(updatedCourse);
          if (message) setFeedback(message);
        }}
      />
    </DashboardLayout>
  );
}
