import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Copy, ExternalLink, QrCode, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { api, getToken } from "../api";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

function emptyForm() {
  return { destination_url: "", code: "", expires_at: "", max_clicks: "" };
}

function statusOf(link) {
  if (!link.is_active) return { label: "Désactivé", cls: "bg-slate-100 text-slate-700" };
  if (link.expires_at && new Date(link.expires_at) <= new Date()) return { label: "Expiré", cls: "bg-amber-100 text-amber-800" };
  if (link.max_clicks !== null && link.click_count >= link.max_clicks) return { label: "Quota atteint", cls: "bg-rose-100 text-rose-800" };
  return { label: "Actif", cls: "bg-emerald-100 text-emerald-800" };
}

export default function DashboardPage() {
  const [links, setLinks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [qr, setQr] = useState({ code: null, url: null });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/v1/links?limit=100");
      setLinks(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err.status === 0 ? "Impossible de joindre l'API. Vérifiez que le backend est démarré (le démarrage peut prendre ~30s sur Render)." : err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => () => { if (qr.url) URL.revokeObjectURL(qr.url); }, [qr.url]);

  function set(name, value) { setForm((f) => ({ ...f, [name]: value })); }

  async function onCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = { destination_url: form.destination_url };
      if (form.code.trim()) payload.code = form.code.trim();
      if (form.expires_at) payload.expires_at = new Date(form.expires_at).toISOString();
      if (form.max_clicks) payload.max_clicks = Number(form.max_clicks);
      const created = await api("/api/v1/links", { method: "POST", body: JSON.stringify(payload) });
      setForm(emptyForm());
      setNotice(`Lien créé : ${created.short_url}`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function copy(text) {
    await navigator.clipboard.writeText(text);
    setNotice("Lien copié.");
  }

  async function toggle(link) {
    try {
      await api(`/api/v1/links/${link.code}`, { method: "PATCH", body: JSON.stringify({ is_active: !link.is_active }) });
      await load();
    } catch (err) { setError(err.message); }
  }

  async function remove(link) {
    if (!confirm(`Supprimer le lien /${link.code} ?`)) return;
    try {
      await api(`/api/v1/links/${link.code}`, { method: "DELETE" });
      await load();
    } catch (err) { setError(err.message); }
  }

  async function showQr(link) {
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/v1/links/${link.code}/qr`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Impossible de charger le QR code.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setQr((old) => { if (old.url) URL.revokeObjectURL(old.url); return { code: link.code, url }; });
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Mes liens</h1>
        <p className="text-sm text-slate-500">Créez des liens courts, suivez les clics et partagez un QR code.</p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Nouveau lien</h2>
        <form onSubmit={onCreate} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2 block">
            <span className="mb-1 block text-sm font-medium text-slate-700">URL de destination *</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" type="url" required placeholder="https://exemple.com/ma-campagne" value={form.destination_url} onChange={(e) => set("destination_url", e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Alias personnalisé (optionnel)</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" placeholder="mon-lien" value={form.code} onChange={(e) => set("code", e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Quota de clics (optionnel)</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" type="number" min="1" value={form.max_clicks} onChange={(e) => set("max_clicks", e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Date d'expiration (optionnel)</span>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-teal-500" type="datetime-local" value={form.expires_at} onChange={(e) => set("expires_at", e.target.value)} />
          </label>
          <div className="flex items-end">
            <button disabled={saving} className="rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
              {saving ? "Création..." : "Raccourcir le lien"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Liens ({total})</h2>
          <button onClick={load} className="text-sm text-teal-700 hover:underline">Actualiser</button>
        </div>
        {loading ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">Chargement des liens...</div>
        ) : links.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">Aucun lien pour l'instant.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Lien court</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Clics</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {links.map((link) => {
                  const st = statusOf(link);
                  return (
                    <tr key={link.id} className="align-top">
                      <td className="px-4 py-3">
                        <a className="font-medium text-teal-700 hover:underline" href={link.short_url} target="_blank" rel="noreferrer">/{link.code}</a>
                        <div className="mt-1 text-xs text-slate-400">{new Date(link.created_at).toLocaleString()}</div>
                      </td>
                      <td className="max-w-xs px-4 py-3">
                        <div className="truncate text-slate-700" title={link.destination_url}>{link.destination_url}</div>
                        {link.expires_at && <div className="mt-1 text-xs text-slate-400">Expire: {new Date(link.expires_at).toLocaleString()}</div>}
                        {link.max_clicks !== null && <div className="mt-1 text-xs text-slate-400">Max: {link.max_clicks}</div>}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{link.click_count}</td>
                      <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${st.cls}`}>{st.label}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button title="Copier" onClick={() => copy(link.short_url)} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Copy size={15} /></button>
                          <Link title="Statistiques" to={`/links/${link.code}/stats`} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><BarChart3 size={15} /></Link>
                          <button title="QR code" onClick={() => showQr(link)} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><QrCode size={15} /></button>
                          <button title={link.is_active ? "Désactiver" : "Activer"} onClick={() => toggle(link)} className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">{link.is_active ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}</button>
                          <a title="Ouvrir" href={link.short_url} target="_blank" rel="noreferrer" className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><ExternalLink size={15} /></a>
                          <button title="Supprimer" onClick={() => remove(link)} className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {qr.url && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-slate-900/40 p-4" onClick={() => setQr((old) => { if (old.url) URL.revokeObjectURL(old.url); return { code: null, url: null }; })}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900">QR code — /{qr.code}</h3>
            <img src={qr.url} alt={`QR code pour ${qr.code}`} className="mx-auto mt-4 rounded-lg border border-slate-200" />
            <a href={qr.url} download={`${qr.code}.png`} className="mt-4 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700">Télécharger</a>
          </div>
        </div>
      )}
    </div>
  );
}
