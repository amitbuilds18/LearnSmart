import { Loader2 } from 'lucide-react';

export default function Loader({ text = 'Loading...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-white">
        <Loader2 className="h-9 w-9 animate-spin text-[#2563EB]" />
        <p className="text-sm font-medium text-slate-600">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-10">
      <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      <span className="text-sm font-medium text-slate-600">{text}</span>
    </div>
  );
}
