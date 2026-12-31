import { useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose, onAddCourse }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  // Allow Escape key to close the mobile sidebar drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
      isActive
        ? 'bg-gradient-to-r from-[#2563EB]/10 to-[#7C3AED]/10 text-[#2563EB]'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="dashboard-sidebar"
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? 'true' : undefined}
        aria-label={isAdmin ? 'Admin dashboard menu' : 'Student dashboard menu'}
        className={`fixed inset-y-0 left-0 z-40 flex w-64 max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        {/* Mobile header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 lg:hidden">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg font-extrabold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <GraduationCap className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
            Learn<span className="text-[#2563EB]">Smart</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            aria-label="Close sidebar menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* User card */}
        <div className="border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm ${
                isAdmin
                  ? 'bg-gradient-to-br from-[#7C3AED] to-[#2563EB]'
                  : 'bg-gradient-to-br from-[#2563EB] to-[#7C3AED]'
              }`}
              aria-hidden="true"
            >
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-600">{user?.email}</p>
            </div>
          </div>
          <span
            className={`mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isAdmin
                ? 'bg-violet-50 text-[#7C3AED]'
                : 'bg-blue-50 text-[#2563EB]'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isAdmin ? 'Administrator' : 'Student Account'}
          </span>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1.5 p-4">
          {isAdmin ? (
            <>
              <NavLink to="/admin" end className={linkClass} onClick={onClose}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Manage Courses
              </NavLink>
              {onAddCourse && (
                <button
                  type="button"
                  onClick={() => {
                    onAddCourse();
                    onClose?.();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#7C3AED] transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Add New Course
                </button>
              )}
            </>
          ) : (
            <NavLink to="/dashboard" end className={linkClass} onClick={onClose}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              My Enrolled Courses
            </NavLink>
          )}

          <NavLink to="/" end className={linkClass} onClick={onClose}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse All Courses
          </NavLink>
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
