import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api";

function StatList({ title, items }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Aucune donnée.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-4 text-sm">
              <span className="truncate text-slate-700">{item.name || "Inconnu"}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{item.count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function StatsPage() {
  const { code } = useParams();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await api(`/api/v1/links/${encodeURIComponent(code)}/stats`);
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [code]);

  if (loading) return <div className="text-sm text-slate-500">Chargement des statistiques...</div>;
  if (error) return (
    <div className="space-y-4">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-teal-700 hover:underline"><ArrowLeft size={16} /> Retour</Link>
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
    </div>
  );

  const daily = stats.daily.map((d) => ({ ...d, label: d.date.slice(5) }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-teal-700 hover:underline"><ArrowLeft size={16} /> Retour</Link>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Statistiques — /{stats.code}</h1>
          <p className="text-sm text-slate-500">Clics totaux: {stats.total_clicks} · Clics enregistrés: {stats.recorded_clicks}</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Clics par jour</h2>
        {daily.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Aucun clic enregistré pour ce lien.</p>
        ) : (
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="clicks" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatList title="Navigateurs" items={stats.browsers} />
        <StatList title="Systèmes" items={stats.operating_systems} />
        <StatList title="Appareils" items={stats.devices} />
        <StatList title="Pays" items={stats.countries} />
      </div>
    </div>
  );
}
