import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Loader2,
  PlayCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import ErrorAlert from '../components/ErrorAlert';
import Loader from '../components/Loader';

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
};

export default function CoursePlayer() {
  const { id } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadEnrollment = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/enrollments/my');
      const found = (data.enrollments || []).find((item) => item.course?._id === id);
      if (!found) {
        setEnrollment(null);
        setError('You are not enrolled in this course yet. Enroll first to start learning.');
      } else {
        setEnrollment(found);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load course player.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEnrollment();
  }, [loadEnrollment]);

  if (loading) {
    return <Loader fullScreen text="Loading your course player..." />;
  }

  if (!enrollment || !enrollment.course) {
    return (
      <main id="main-content" className="mx-auto max-w-3xl px-4 py-16">
        <ErrorAlert message={error || 'Enrollment not found.'} onRetry={loadEnrollment} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/courses/${id}`} className="btn-primary">
            View Course Details
          </Link>
          <Link to="/dashboard" className="btn-outline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            My Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const course = enrollment.course;
  const lessons = [...(course.lessons || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  const completedSet = new Set((enrollment.completedLessons || []).map((lid) => String(lid)));
  const progressPercent = Number(enrollment.progressPercent || 0);
  const safeIndex = Math.min(activeLessonIndex, Math.max(0, lessons.length - 1));
  const activeLesson = lessons[safeIndex];
  const isCurrentCompleted = activeLesson ? completedSet.has(String(activeLesson._id)) : false;
  const embedUrl = activeLesson?.videoUrl ? getYouTubeEmbedUrl(activeLesson.videoUrl) : null;

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    setTogglingId(activeLesson._id);
    setError('');
    setFeedback('');

    try {
      const { data } = await api.patch(
        `/enrollments/${course._id}/lessons/${activeLesson._id}/toggle`
      );
      setEnrollment(data.enrollment);
      setFeedback(data.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update lesson progress.'));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <main id="main-content" className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Progress Header */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <Link
                to="/dashboard"
                className="mb-2 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-slate-600 transition hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to My Dashboard
              </Link>
              <h1 className="break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {course.title}
              </h1>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-xs font-medium text-slate-600">Course Progress</p>
              <p className="text-2xl font-extrabold text-[#2563EB]" aria-live="polite">
                {progressPercent}%
              </p>
            </div>
          </div>

          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Course completion progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {completedSet.size} of {lessons.length}{' '}
            {lessons.length === 1 ? 'lesson' : 'lessons'} completed
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <ErrorAlert message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {lessons.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BookOpen className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">Lessons coming soon</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-600">
              The admin has not added lessons to this course yet. Check back soon!
            </p>
            <Link to="/dashboard" className="btn-primary mt-5">
              Return to Dashboard
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Lesson Checklist Sidebar */}
            <aside className="order-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:order-1 lg:col-span-1">
              <h2 className="mb-3 px-2 text-sm font-bold text-slate-900">
                Course Lessons ({lessons.length})
              </h2>
              <ul className="space-y-1.5">
                {lessons.map((lesson, idx) => {
                  const done = completedSet.has(String(lesson._id));
                  const isActive = idx === safeIndex;
                  return (
                    <li key={lesson._id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLessonIndex(idx);
                          setFeedback('');
                        }}
                        className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          isActive
                            ? 'bg-blue-50 font-semibold text-[#2563EB]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2
                            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className={`mt-0.5 h-5 w-5 shrink-0 ${
                              isActive ? 'text-[#2563EB]' : 'text-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="break-words leading-snug">
                            {idx + 1}. {lesson.title}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs font-normal text-slate-500">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {lesson.duration || '10 min'}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* Active Lesson Content */}
            <section className="order-1 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:order-2 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[#7C3AED]">
                  Lesson {safeIndex + 1} of {lessons.length}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeLesson.duration || '10 min'}
                </span>
              </div>

              <h2 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900">
                {activeLesson.title}
              </h2>

              {/* Optional Video Embed or Link */}
              {activeLesson.videoUrl && (
                <div className="mt-5">
                  {embedUrl ? (
                    <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                      <iframe
                        src={embedUrl}
                        title={activeLesson.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <a
                      href={activeLesson.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-[#2563EB] transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <PlayCircle className="h-5 w-5" aria-hidden="true" />
                      Open Video Resource
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-6 rounded-xl bg-slate-50 p-5">
                <h3 className="text-sm font-bold text-slate-900">Lesson Notes</h3>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
                  {activeLesson.content}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleToggleComplete}
                  disabled={togglingId === activeLesson._id}
                  className={isCurrentCompleted ? 'btn-outline border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'btn-primary'}
                >
                  {togglingId === activeLesson._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  {togglingId === activeLesson._id
                    ? 'Saving...'
                    : isCurrentCompleted
                    ? 'Completed — Undo'
                    : 'Mark as Complete'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => {
                      setActiveLessonIndex((prev) => Math.max(0, prev - 1));
                      setFeedback('');
                    }}
                    className="btn-outline flex-1 sm:flex-none"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex >= lessons.length - 1}
                    onClick={() => {
                      setActiveLessonIndex((prev) => Math.min(lessons.length - 1, prev + 1));
                      setFeedback('');
                    }}
                    className="btn-secondary flex-1 sm:flex-none"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
