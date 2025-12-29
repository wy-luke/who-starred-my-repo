import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-2xl font-bold tracking-tight">404</div>
        <div className="mt-2 text-slate-600">页面不存在或已被移动。</div>
        <div className="mt-5">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}
