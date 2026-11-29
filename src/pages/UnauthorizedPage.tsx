import { Link } from "react-router-dom";

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <h1 className="text-xl font-bold text-slate-900">Unauthorized</h1>
      <p className="text-slate-600">Your role does not have access to this area.</p>
      <Link to="/" className="text-brand-600 hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}