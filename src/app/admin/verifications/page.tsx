"use client";
import { useEffect, useState } from "react";
import { Preferences } from "@capacitor/preferences";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

const TOKEN_KEY = "sekkito:admin_token";
const API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

type VerifyRow = { id: string; title?: string; name?: string; lastVerifiedAt: string | null; stale: boolean; state?: string };

export default function AdminVerificationsPage() {
  const [token, setKeken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<{ opportunities: VerifyRow[]; merchants: VerifyRow[]; homestays: VerifyRow[]; drivers?: VerifyRow[] } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { void Preferences.get({ key: TOKEN_KEY }).then(({ value }) => { if (value) { setKeken(value); void load(value); } }); }, []);

  async function load(t: string) {
    const res = await fetch(`${API}/api/admin/verifications`, { headers: { authorization: `Bearer ${t}` } });
    if (!res.ok) { alert("Invalid token or API unavailable"); return; }
    setAuthed(true);
    await Preferences.set({ key: TOKEN_KEY, value: t });
    setData(await res.json());
  }

  async function verify(kind: "opportunities" | "merchants" | "homestays" | "drivers", id: string) {
    setBusy(`${kind}:${id}`);
    const path = kind === "opportunities" ? `/api/admin/opportunities/${id}/verify`
      : kind === "merchants" ? `/api/admin/merchants/${id}/verify`
      : kind === "homestays" ? `/api/admin/listings/${id}/verify`
      : `/api/admin/drivers/${id}/verify`;
    await fetch(`${API}${path}`, { method: "POST", headers: { authorization: `Bearer ${token}` } });
    setBusy(null);
    await load(token);
  }

  if (!authed) {
    return (
      <main className="min-h-screen bg-[#050505] px-6 py-10 text-white">
        <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <Link href="/admin/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><Icon name="arrow-left" size={15} aria-hidden="true" />Back to admin</Link>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/45"><Icon name="shield" size={14} aria-hidden="true" />Sekkito Admin</p>
          <h1 className="text-2xl font-bold">Baris gilir pengesahan</h1>
          <p className="text-sm text-white/60">Enter ADMIN_TOKEN to review and verify listings.</p>
          <label className="block">
            <span className="mb-1 inline-flex items-center gap-2 text-sm text-white/75"><Icon name="key" size={14} aria-hidden="true" />Admin token</span>
            <input className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white placeholder:text-white/30" placeholder="ADMIN_TOKEN" value={token} onChange={(e) => setKeken(e.target.value)} />
          </label>
          <button onClick={() => void load(token)} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#A78BFA] py-3 font-medium text-[#050505]">
            <Icon name="log-in" size={16} aria-hidden="true" />
            Login
          </button>
        </div>
      </main>
    );
  }
  if (!data) return <div className="min-h-screen bg-[#050505] p-6 text-white/70">Loading…</div>;

  const Section = ({ title, kind, rows, icon }: { title: string; kind: "opportunities" | "merchants" | "homestays" | "drivers"; rows: VerifyRow[]; icon: string }) => (
    <section className="space-y-3">
      <h2 className="inline-flex items-center gap-2 font-semibold text-white"><Icon name={icon} size={18} aria-hidden="true" />{title}</h2>
      {rows.map((r) => (
        <div key={r.id} className={`rounded-xl border p-4 ${r.stale ? "border-rose-400/30 bg-rose-400/5" : "border-white/10 bg-white/[0.03]"}`}>
          <p className="font-medium text-white">{r.title ?? r.name}</p>
          <p className="mt-1 text-xs text-white/50">
            {r.lastVerifiedAt ? `Verified: ${new Date(r.lastVerifiedAt).toLocaleDateString()}` : "Not verified"}
            {r.stale && <span className="ml-2 text-rose-300">· STALE</span>} {r.state ? `· ${r.state}` : ""}
          </p>
          <button onClick={() => void verify(kind, r.id)} disabled={busy === `${kind}:${r.id}`} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white disabled:opacity-50">
            {busy === `${kind}:${r.id}` ? <Icon name="loader-circle" size={14} className="animate-spin" aria-hidden="true" /> : <Icon name="badge-check" size={14} aria-hidden="true" />}
            Verify
          </button>
        </div>
      ))}
      {rows.length === 0 && <p className="text-sm text-white/45">None.</p>}
    </section>
  );

  return (
    <main className="min-h-screen bg-[#050505] px-6 py-8 text-white">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <Link href="/admin/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><Icon name="arrow-left" size={15} aria-hidden="true" />Back to admin</Link>
          <p className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/45"><Icon name="shield" size={14} aria-hidden="true" />Sekkito</p>
          <h1 className="mt-2 text-3xl font-bold">Baris gilir pengesahan</h1>
          <p className="mt-2 text-sm text-white/60">Verify listings so the “Verified” badge stays trustworthy.</p>
        </div>
        <Section title="Opportunities" kind="opportunities" rows={data.opportunities} icon="briefcase" />
        <Section title="Peniaga" kind="merchants" rows={data.merchants} icon="building-2" />
        <Section title="Homestays" kind="homestays" rows={data.homestays} icon="house" />
        <Section title="Pemandu" kind="drivers" rows={data.drivers ?? []} icon="car" />
      </div>
    </main>
  );
}
