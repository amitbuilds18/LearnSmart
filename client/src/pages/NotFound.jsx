import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900">404</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <ArrowLeft className="h-4 w-4" />
        Back to LearnSmart
      </Link>
    </div>
  );
}
