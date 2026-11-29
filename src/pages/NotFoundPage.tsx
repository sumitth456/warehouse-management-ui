import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="text-brand-600 hover:underline">
        Return home
      </Link>
    </div>
  );
}