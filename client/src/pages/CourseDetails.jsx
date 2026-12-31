import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ErrorAlert from '../components/ErrorAlert';

const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80';

function CourseDetailsSkeleton() {
  return (
    <main id="main-content" className="bg-white py-10" role="status" aria-label="Loading course details">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 h-4 w-36 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-slate-200" />
            <div className="mt-6 flex gap-2.5">
              <div className="h-6 w-28 animate-pulse rounded-full bg-slate-200" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
            </div>
            <div className="mt-4 h-9 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="mt-8 h-5 w-40 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 space-y-2.5">
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="h-8 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
              <div className="my-5 space-y-3 border-y border-slate-100 py-5">
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-12 w-full animate-pulse rounded-lg bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isStudent } = useAuth();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const loadCourseData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data.course);

      if (isStudent) {
        try {
          const enrollRes = await api.get('/enrollments/my');
          const found = (enrollRes.data.enrollments || []).some(
            (item) => item.course?._id === id
          );
          setIsEnrolled(found);
        } catch {
          setIsEnrolled(false);
        }
      } else {
        setIsEnrolled(false);
        setActionMessage('');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load course details.'));
    } finally {
      setLoading(false);
    }
  }, [id, isStudent]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${id}` } });
      return;
    }

    setEnrolling(true);
    setError('');
    setActionMessage('');

    try {
      await api.post('/enrollments', { courseId: id });
      setIsEnrolled(true);
      setActionMessage('You are enrolled! Find this course anytime in your dashboard.');
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setIsEnrolled(true);
        setActionMessage('You are already enrolled in this course.');
      } else {
        setError(getErrorMessage(err, 'Could not complete enrollment.'));
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <CourseDetailsSkeleton />;
  }

  if (!course) {
    return (
      <main id="main-content" className="mx-auto max-w-3xl px-4 py-16">
        <ErrorAlert message={error || 'Course not found.'} onRetry={loadCourseData} />
        <Link to="/" className="btn-outline mt-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Courses
        </Link>
      </main>
    );
  }

  const numericPrice = Number(course.price || 0);

  return (
    <main id="main-content" className="bg-white py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-slate-600 transition hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all courses
        </Link>

        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {actionMessage && (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{actionMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionMessage('')}
              className="rounded-md p-1 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              aria-label="Dismiss success message"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Content */}
          <div className="min-w-0 lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              <img
                src={course.thumbnail || FALLBACK_THUMBNAIL}
                alt={course.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_THUMBNAIL;
                }}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Free Enrollment
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-[#7C3AED]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {course.duration}
                </span>
                {course.category && (
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    {course.category}
                  </span>
                )}
                {course.level && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {course.level}
                  </span>
                )}
                {isEnrolled && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Enrolled
                  </span>
                )}
              </div>

              <h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {course.title}
              </h1>

              <h2 className="mt-8 text-lg font-bold text-slate-900">About this course</h2>
              <p className="mt-3 whitespace-pre-line break-words text-base leading-relaxed text-slate-600">
                {course.description}
              </p>

              {Array.isArray(course.lessons) && course.lessons.length > 0 && (
                <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">Course Syllabus</h2>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                      {course.lessons.length}{' '}
                      {course.lessons.length === 1 ? 'lesson' : 'lessons'}
                    </span>
                  </div>
                  <ol className="space-y-2.5">
                    {[...course.lessons]
                      .sort((a, b) => (a.order || 0) - (b.order || 0))
                      .map((lesson, idx) => (
                        <li
                          key={lesson._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                        >
                          <span className="min-w-0 break-words font-medium text-slate-900">
                            {idx + 1}. {lesson.title}
                          </span>
                          <span className="shrink-0 text-xs font-medium text-slate-500">
                            {lesson.duration || '10 min'}
                          </span>
                        </li>
                      ))}
                  </ol>
                </section>
              )}
            </div>
          </div>

          {/* Right Enrollment Card */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-[#2563EB]">Free</span>
                {numericPrice > 0 && (
                  <span className="text-base font-medium text-slate-500 line-through">
                    ₹{numericPrice}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                No payment required. Instant access in your dashboard.
              </p>

              <dl className="my-5 space-y-3 border-y border-slate-100 py-5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Duration</dt>
                  <dd className="font-semibold text-slate-900">{course.duration}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Access</dt>
                  <dd className="font-semibold text-slate-900">Self-paced</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Enrollment fee</dt>
                  <dd className="font-semibold text-emerald-700">₹0 (Free)</dd>
                </div>
              </dl>

              {isAdmin ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 rounded-lg bg-violet-50 px-3.5 py-3 text-xs font-medium text-[#7C3AED]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Admin accounts manage courses and do not enroll as students.</span>
                  </div>
                  <Link to="/admin" className="btn-secondary w-full">
                    Go to Admin Panel
                  </Link>
                </div>
              ) : isEnrolled ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Enrolled
                  </div>
                  <Link to={`/learn/${course._id}`} className="btn-secondary w-full">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    Start Learning
                  </Link>
                  <Link to="/dashboard" className="btn-outline w-full">
                    Go to My Dashboard
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="btn-primary w-full py-3 text-base"
                >
                  {enrolling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {enrolling
                    ? 'Enrolling...'
                    : isAuthenticated
                    ? 'Enroll for Free'
                    : 'Log in to Enroll'}
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
