import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import CourseCard from '../components/CourseCard';
import ErrorAlert from '../components/ErrorAlert';

function DashboardCourseSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      aria-hidden="true"
    >
      <div className="aspect-[16/10] w-full animate-pulse bg-slate-200" />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200" />
          <div className="h-3.5 w-12 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-5 w-3/5 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-3.5 w-full animate-pulse rounded bg-slate-100" />
        <div className="mt-2 h-3.5 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/enrollments/my');
      const valid = (data.enrollments || []).filter((item) => item.course);
      setEnrollments(valid);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your enrolled courses.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Student'}`}
      subtitle="Track all the courses you have enrolled in."
      actions={
        <Link to="/" className="btn-primary">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Browse Courses
        </Link>
      }
    >
      {/* Stats Row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-600">Enrolled Courses</p>
            <p className="text-2xl font-extrabold text-slate-900" aria-live="polite">
              {loading ? '—' : enrollments.length}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-[#7C3AED]">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-600">Completed Courses</p>
            <p className="text-2xl font-extrabold text-slate-900" aria-live="polite">
              {loading
                ? '—'
                : enrollments.filter(
                    (e) =>
                      (e.course?.lessons?.length || 0) > 0 &&
                      Number(e.progressPercent) === 100
                  ).length}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorAlert message={error} onRetry={fetchEnrollments} />
        </div>
      )}

      {loading ? (
        <div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-label="Loading your enrolled courses"
        >
          {[1, 2, 3].map((item) => (
            <DashboardCourseSkeleton key={item} />
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No enrollments yet</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-600">
            Browse the catalog and enroll in any course for free — it takes one click.
          </p>
          <Link to="/" className="btn-primary mt-5">
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <CourseCard
              key={enrollment._id}
              course={enrollment.course}
              enrolledDate={enrollment.enrollmentDate}
              isEnrolled
              progress={Number(enrollment.progressPercent || 0)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
