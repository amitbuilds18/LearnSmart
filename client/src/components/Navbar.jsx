import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
      isActive
        ? 'bg-blue-50 text-[#2563EB]'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg text-lg font-extrabold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            Learn<span className="text-[#2563EB]">Smart</span>
          </span>
        </Link>

        {/* Desktop Nav (switches neatly at md: 768px) */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Courses
          </NavLink>

          {isAuthenticated && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
              ) : (
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              )}
              {isAdmin ? 'Admin Panel' : 'My Dashboard'}
            </NavLink>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              {/* Hide long name chip at 768px so navbar never cramps; show full badge from lg: (1024px+) */}
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 lg:flex">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[130px] truncate text-sm font-medium text-slate-700">
                  {user?.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'bg-violet-100 text-[#7C3AED]'
                      : 'bg-blue-100 text-[#2563EB]'
                  }`}
                >
                  {user?.role}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline px-3.5 py-2"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline px-4 py-2">
                Log in
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] md:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-menu"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-menu"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 shadow-sm md:hidden"
        >
          <div className="flex flex-col gap-2">
            <NavLink to="/" end className={navLinkClass}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Courses
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to={dashboardPath} className={navLinkClass}>
                  {isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
                  ) : (
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isAdmin ? 'Admin Panel' : 'My Dashboard'}
                </NavLink>

                <div className="my-1 border-t border-slate-100 pt-2">
                  <p className="truncate px-3 text-xs text-slate-600">
                    Signed in as{' '}
                    <span className="font-semibold text-slate-900">{user?.name}</span>{' '}
                    <span className="capitalize">({user?.role})</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-outline w-full justify-center"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <Link to="/login" className="btn-outline w-full justify-center">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary w-full justify-center">
                  Get Started Free
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
