import { NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  LayoutGrid,
  LogOut,
  Settings,
  Truck,
  Warehouse,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-brand-600 text-white shadow-sm"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

export function AppLayout() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isAuditor = user?.role === "ADMIN" || user?.role === "AUDITOR";
  const canOperate = user?.role === "ADMIN" || user?.role === "TECHNICIAN";

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside
        aria-label="Main navigation"
        className="w-full border-b border-slate-200 bg-white md:w-64 md:border-b-0 md:border-r"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
          <Warehouse className="h-7 w-7 text-brand-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">WMS Console</p>
            <p className="text-xs text-slate-500">{user?.username} · {user?.role}</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-1 p-3 md:flex-col">
          <NavLink to="/" end className={linkClass}>
            <LayoutGrid className="h-4 w-4" />
            Dashboard
          </NavLink>
          <NavLink to="/warehouse" className={linkClass}>
            <Warehouse className="h-4 w-4" />
            Warehouse Map
          </NavLink>
          {canOperate && (
            <NavLink to="/load-pallet" className={linkClass}>
              <Truck className="h-4 w-4" />
              Load Pallet
          </NavLink>
          )}
          <NavLink to="/shuttle" className={linkClass}>
            <Truck className="h-4 w-4" />
            Shuttle Status
          </NavLink>
          {isAuditor && (
            <NavLink to="/analytics" className={linkClass}>
              <BarChart3 className="h-4 w-4" />
              Auditor Analytics
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin/users" className={linkClass}>
              <Settings className="h-4 w-4" />
              User Management
            </NavLink>
          )}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={() => logout()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}