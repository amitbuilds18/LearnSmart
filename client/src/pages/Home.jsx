import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/axios';
import CourseCard from '../components/CourseCard';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  SORT_OPTIONS,
} from '../constants/courseOptions';

const PAGE_SIZE = 6;

function CourseCardSkeleton() {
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
        <div className="mt-2 h-3.5 w-5/6 animate-pulse rounded bg-slate-100" />
        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { isAuthenticated, isAdmin, isStudent } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        sort: sortBy,
      };
      if (appliedSearch) params.search = appliedSearch;
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedLevel !== 'All') params.level = selectedLevel;

      const { data } = await api.get('/courses', { params });
      setCourses(data.courses || []);
      setTotal(Number(data.total ?? data.courses?.length ?? 0));
      setTotalPages(Math.max(1, Number(data.totalPages || 1)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load courses. Is the backend server running?'));
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, selectedCategory, selectedLevel, sortBy, page]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (!isStudent) {
      setEnrolledIds(new Set());
      return;
    }

    let active = true;
    const fetchMyEnrollments = async () => {
      try {
        const { data } = await api.get('/enrollments/my');
        if (active) {
          const ids = new Set(
            (data.enrollments || []).map((e) => e.course?._id).filter(Boolean)
          );
          setEnrolledIds(ids);
        }
      } catch {
        // Keep public catalog usable even if enrollment badges fail to load
      }
    };

    fetchMyEnrollments();
    return () => {
      active = false;
    };
  }, [isStudent]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchTerm.trim());
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setAppliedSearch('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('newest');
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
  };

  const hasActiveFilters =
    Boolean(appliedSearch) || selectedCategory !== 'All' || selectedLevel !== 'All';

  return (
    <main id="main-content" className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-blue-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1 text-xs font-semibold text-[#7C3AED]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Free Enrollment · Self-Paced Learning
            </span>

            <h1 className="mt-5 break-words text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Master in-demand tech skills with{' '}
              <span className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] bg-clip-text text-transparent">
                LearnSmart
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Practical, structured courses built for students and developers. Enroll in one click
              and track lesson progress from your personal dashboard.
            </p>

            {/* Primary Hero CTAs */}
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <a href="#courses" className="btn-primary px-6 py-3 text-base">
                Browse Courses
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>

              {isAuthenticated ? (
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="btn-outline px-6 py-3 text-base"
                >
                  {isAdmin ? 'Open Admin Panel' : 'Go to My Dashboard'}
                </Link>
              ) : (
                <Link to="/register" className="btn-outline px-6 py-3 text-base">
                  Create Free Account
                </Link>
              )}
            </div>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="course-search" className="sr-only">
                Search courses by title or description
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="course-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search courses (e.g. MERN, React, DSA)..."
                  className="input-field h-12 pl-11 pr-10"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setAppliedSearch('');
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    aria-label="Clear search query"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button type="submit" className="btn-secondary h-12 px-6">
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Course Catalog */}
      <section
        id="courses"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-2xl font-bold tracking-tight text-slate-900">
              {appliedSearch ? `Results for "${appliedSearch}"` : 'Explore Courses'}
            </h2>
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {loading
                ? 'Loading course catalog...'
                : `${total} ${total === 1 ? 'course' : 'courses'} found`}
            </p>
          </div>

          {/* Level & Sort Controls */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <label htmlFor="level-filter" className="shrink-0 text-xs font-semibold text-slate-600">
                Level
              </label>
              <select
                id="level-filter"
                value={selectedLevel}
                onChange={(e) => {
                  setSelectedLevel(e.target.value);
                  setPage(1);
                }}
                className="input-field py-2 text-sm sm:w-36"
              >
                <option value="All">All Levels</option>
                {COURSE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-filter" className="shrink-0 text-xs font-semibold text-slate-600">
                Sort
              </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="input-field py-2 text-sm sm:w-36"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button type="button" onClick={resetAllFilters} className="btn-outline py-2">
                <X className="h-4 w-4" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter courses by category"
        >
          {['All', ...COURSE_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-[#2563EB]/40 hover:bg-blue-50 hover:text-[#2563EB]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onRetry={fetchCourses} />
          </div>
        )}

        {loading ? (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading courses"
            role="status"
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <CourseCardSkeleton key={item} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No matching courses</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-600">
              {hasActiveFilters
                ? 'Try clearing your search, category, or level filters to see all available courses.'
                : 'Courses added by the admin will appear here.'}
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={resetAllFilters} className="btn-primary mt-5">
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  isEnrolled={enrolledIds.has(course._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Course catalog pagination"
                className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row"
              >
                <p className="text-xs font-medium text-slate-600">
                  Page <span className="font-bold text-slate-900">{page}</span> of{' '}
                  <span className="font-bold text-slate-900">{totalPages}</span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                    className="btn-outline px-3 py-2 text-xs"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </button>

                  <div className="hidden items-center gap-1 sm:flex">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={pageNum === page ? 'page' : undefined}
                        onClick={() => handlePageChange(pageNum)}
                        className={`h-9 w-9 rounded-lg text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          pageNum === page
                            ? 'bg-[#2563EB] text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className="btn-outline px-3 py-2 text-xs"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}
