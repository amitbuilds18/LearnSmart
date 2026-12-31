import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock } from 'lucide-react';

const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80';

export default function CourseCard({
  course,
  enrolledDate,
  isEnrolled = false,
  progress = null,
}) {
  const numericPrice = Number(course.price || 0);
  const lessonCount = Array.isArray(course.lessons) ? course.lessons.length : 0;
  const showProgress = isEnrolled && typeof progress === 'number' && lessonCount > 0;
  const actionPath = isEnrolled ? `/learn/${course._id}` : `/courses/${course._id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-md">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-slate-100">
        <img
          src={course.thumbnail || FALLBACK_THUMBNAIL}
          alt={course.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_THUMBNAIL;
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {isEnrolled ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Enrolled
          </span>
        ) : (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur">
            Free Enrollment
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
            {course.duration}
          </span>
          <span className="font-bold text-emerald-700">
            {numericPrice === 0 ? (
              'Free'
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span className="font-normal text-slate-500 line-through">₹{numericPrice}</span>
                <span>Free</span>
              </span>
            )}
          </span>
        </div>

        {(course.category || course.level) && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {course.category && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                {course.category}
              </span>
            )}
            {course.level && (
              <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-[#7C3AED]">
                {course.level}
              </span>
            )}
          </div>
        )}

        {/* Reserved min-height keeps sibling cards aligned */}
        <h3 className="line-clamp-2 min-h-[3.25rem] break-words text-lg font-bold leading-snug text-slate-900 transition group-hover:text-[#2563EB]">
          {course.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-[2.6rem] flex-1 break-words text-sm leading-relaxed text-slate-600">
          {course.description}
        </p>

        {enrolledDate && (
          <p className="mt-3 text-xs font-medium text-slate-600">
            Enrolled on{' '}
            {new Date(enrolledDate).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        )}

        {lessonCount > 0 && !showProgress && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'}
          </p>
        )}

        {showProgress && (
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600">Progress</span>
              <span className="text-[#2563EB]">{progress}%</span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progress for ${course.title}`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#7C3AED] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100">
          <Link
            to={actionPath}
            aria-label={isEnrolled ? `Continue learning ${course.title}` : `View details for ${course.title}`}
            className={`w-full ${isEnrolled ? 'btn-secondary' : 'btn-primary'}`}
          >
            {isEnrolled ? (progress === 100 ? 'Review Course' : 'Continue Learning') : 'View Course'}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
