import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">
              Learn<span className="text-[#2563EB]">Smart</span>
            </p>
            <p className="text-xs text-slate-600">Free online learning platform for developers.</p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            to="/"
            className="rounded font-medium text-slate-600 transition hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            Browse Courses
          </Link>
          {isAuthenticated ? (
            <Link
              to={isAdmin ? '/admin' : '/dashboard'}
              className="rounded font-medium text-slate-600 transition hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {isAdmin ? 'Admin Panel' : 'My Dashboard'}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded font-medium text-slate-600 transition hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded font-medium text-slate-600 transition hover:text-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}
