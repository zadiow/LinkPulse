import { Link, NavLink, Outlet } from "react-router-dom";
import { BarChart3, Link2, LogOut } from "lucide-react";
import { useAuth } from "../auth";

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white">
              <Link2 size={18} />
            </span>
            <span>LinkPulse</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            {user ? (
              <>
                <NavLink to="/" className={({ isActive }) => `inline-flex items-center gap-2 rounded-lg px-3 py-2 ${isActive ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50"}`}>
                  <BarChart3 size={16} /> Tableau de bord
                </NavLink>
                <span className="hidden text-slate-500 sm:inline">{user.username}</span>
                <button onClick={logout} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50">
                  <LogOut size={16} /> Sortir
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50">Connexion</NavLink>
                <NavLink to="/register" className="rounded-lg bg-teal-600 px-3 py-2 font-medium text-white hover:bg-teal-700">Créer un compte</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
