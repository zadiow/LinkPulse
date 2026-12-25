import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.message || "Inscription impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Créer un compte</h1>
      <p className="mt-1 text-sm text-slate-500">Commencez à raccourcir vos liens.</p>
      {error && <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Nom d'utilisateur</span>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" value={form.username} onChange={(e) => set("username", e.target.value)} minLength={3} maxLength={50} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Email</span>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Mot de passe</span>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} minLength={8} required />
        </label>
        <button disabled={loading} className="w-full rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Déjà inscrit ? <Link to="/login" className="font-medium text-teal-700 hover:underline">Se connecter</Link>
      </p>
    </div>
  );
}
