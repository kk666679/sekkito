"use client";
import { Icon } from "@/components/icons/Icon";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { api, postOrQueue } from "@/lib/api";
import { getCachedOpportunities } from "@/lib/preferences";
import { FALLBACK_OPPORTUNITIES } from "@/lib/sample-data";
import type { Opportunity } from "@/lib/types";
import { ShareButton } from "@/components/ShareButton";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function BizDetail() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const [item, setItem] = useState<Opportunity | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitStatus, setSendStatus] = useState<"idle" | "sending" | "done" | "queued" | "error">("idle");

  useEffect(() => {
    void (async () => {
      const cached = await getCachedOpportunities();
      const pool = cached?.length ? cached : FALLBACK_OPPORTUNITIES;
      setItem(pool.find((o) => o.id === id) ?? null);
      try {
        const remote = await api.getOpportunity(id);
        if (remote?.id) setItem(remote);
      } catch {
        try {
          const list = await api.getOpportunities("ALL");
          const found = list.find((o) => o.id === id);
          if (found) setItem(found);
        } catch {
          // keep cached/fallback
        }
      }
    })();
  }, [id]);

  async function submit() {
    if (!id) return;
    setSendStatus("sending");
    const { queued, ok } = await postOrQueue(`/api/opportunities/${id}/apply`, {
      applicantName: name,
      phone,
      note,
    });
    if (!ok) return setSendStatus("error");
    setSendStatus(queued ? "queued" : "done");
  }

  if (!id) return <section className="card"><p>ID peluang tiada. / Missing opportunity ID.</p></section>;
  if (!item) return <section className="card"><p>Peluang tidak ditemui. / Opportunity not found.</p></section>;

  return (
    <section className="space-y-4">
      <div className="card">
        <p className="eyebrow inline-flex items-center gap-2"><Icon name="briefcase" size={14} aria-hidden="true" />SekkitoBiz · {formatType(item.type)}</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">{item.title}</h1>
        <p className="muted mt-2 inline-flex items-center gap-1.5"><Icon name="building-2" size={14} aria-hidden="true" />{item.provider}{item.stationName ? ` · ${item.stationName}` : ""}</p>

        <div className="meta-row mt-4">
          <span className={`badge ${item.status === "CLOSING_SOON" ? "badge-warn" : item.status === "CLOSED" ? "badge-muted" : ""}`}>{item.status}</span>
          {item.deadline && <span className="inline-flex items-center gap-1.5"><Icon name="calendar-days" size={13} aria-hidden="true" />Tutup: {new Date(item.deadline).toLocaleDateString("ms-MY")}</span>}
          {item.valueMyr != null && <span className="inline-flex items-center gap-1.5">Nilai / Value: RM {item.valueMyr.toLocaleString("en-MY")}</span>}
        </div>

        <hr className="divider" />
        <div className="kv">
          <dt className="inline-flex items-center gap-2"><Icon name="file-text" size={14} aria-hidden="true" />Butiran</dt>
          <dd>{item.description}</dd>
        </div>
        <div className="kv mt-4">
          <dt className="inline-flex items-center gap-2"><Icon name="link" size={14} aria-hidden="true" />Sumber</dt>
          <dd>
            {item.sourceUrl ? (
              <a href={item.sourceUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                {item.sourceUrl}
              </a>
            ) : (
              "Confirm dengan penyedia rasmi / Verify with official provider"
            )}
          </dd>
        </div>
        <div className="kv mt-4">
          <dt className="inline-flex items-center gap-2"><Icon name="phone" size={14} aria-hidden="true" />Hubungan</dt>
          <dd>{item.contact ?? "Rujuk sumber rasmi / Refer to official source"}</dd>
        </div>

        <div className="notice mt-5">
          <strong>Nota komuniti / Community note:</strong> Ini senarai maklumat komuniti, bukan jaminan
          tawaran. Confirm kelayakan, tarikh, and dokumen dengan sumber rasmi.
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <ShareButton title={item.title} text={`${item.title} (${item.provider}) — SekkitoBiz`} />
          <Link className="btn-secondary inline-flex items-center gap-2" href="/biz/"><Icon name="arrow-left" size={16} aria-hidden="true" />Kembali</Link>
        </div>
      </div>

      <div className="card">
        <h2 className="inline-flex items-center gap-2 text-lg font-semibold"><Icon name="send" size={18} aria-hidden="true" />Mohon / Apply</h2>
        <p className="muted mt-1 text-sm">Hantar minat anda. Jika tiada isyarat, permohonan akan dihantar apabila talian kembali.</p>
        <div className="mt-4 grid gap-3">
          <label className="label">
            <span className="inline-flex items-center gap-2"><Icon name="user-round" size={14} aria-hidden="true" />Nama penuh</span>
            <Input className="h-11" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama penuh" autoComplete="name" required />
          </label>
          <label className="label">
            <span className="inline-flex items-center gap-2"><Icon name="phone" size={14} aria-hidden="true" />Telefon</span>
            <Input className="h-11" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+60..." autoComplete="tel" required />
          </label>
          <label className="label">
            <span className="inline-flex items-center gap-2"><Icon name="file-text" size={14} aria-hidden="true" />Nota (pilihan)</span>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Saya berminat..." rows={3} />
          </label>
          <Button
            type="button"
            onClick={() => void submit()}
            disabled={!name || !phone || submitStatus === "sending"}
            size="lg"
            className="h-11"
          >
            {submitStatus === "sending" ? <Icon name="loader-circle" size={16} className="animate-spin" aria-hidden="true" /> : <Icon name="send" size={16} aria-hidden="true" />}
            {submitStatus === "sending" ? "Menghantar…" : "Hantar permohonan"}
          </Button>
          {submitStatus === "done" && <Alert role="status" className="border-primary/25 bg-primary/5"><Icon name="circle-check" aria-hidden="true" /><AlertTitle>Permohonan dihantar</AlertTitle></Alert>}
          {submitStatus === "queued" && <Alert role="status" className="border-amber-400/20 bg-amber-400/5"><Icon name="clock" aria-hidden="true" /><AlertTitle>Disimpan untuk dihantar apabila talian kembali</AlertTitle></Alert>}
          {submitStatus === "error" && <Alert variant="destructive"><Icon name="circle-alert" aria-hidden="true" /><AlertTitle>Permohonan tidak berjaya</AlertTitle><AlertPenerangan>Sila cuba lagi.</AlertPenerangan></Alert>}
        </div>
      </div>
    </section>
  );
}

function formatType(type: Opportunity["type"]): string {
  return type.replace(/_/g, " ");
}

export default function BizDetailPage() {
  return (
    <Suspense fallback={<section className="card"><p className="muted">Loading opportunity...</p></section>}>
      <BizDetail />
    </Suspense>
  );
}
