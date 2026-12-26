"use client";
import { Icon } from "@/components/icons/Icon";

import { useState } from "react";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

type Role = "customer" | "merchant" | "driver" | "provider";

const roles: { value: Role; label: string }[] = [
  { value: "customer", label: "Pelanggan" },
  { value: "merchant", label: "Peniaga / Penjual" },
  { value: "driver", label: "Pemandu" },
  { value: "provider", label: "Penyedia Perkhidmatan" },
];

function isRole(value: string): value is Role {
  return roles.some((role) => role.value === value);
}

export function PartnerForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("merchant");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!name.trim() || !email.trim()) {
      setErr("Sila masukkan nama and e-mel anda.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
      if (!apiUrl) {
        throw new Error("Perkhidmatan permohonan belum disediakan.");
      }
      const res = await fetch(`${apiUrl}/api/v1/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, message, source: "landing-partner" }),
      });
      if (!res.ok) {
        throw new Error("Permohonan tidak dapat dihantar buat masa ini.");
      }
      setStatus("done");
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Permohonan tidak dapat dihantar buat masa ini.",
      );
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="mt-8 rounded-2xl border border-[#16A37A]/25 bg-[#16A37A]/[0.08] p-6">
        <div className="flex items-start gap-3">
          <Icon name="circle-check" className="mt-0.5 text-[#16A37A]" size={20} aria-hidden="true" />
          <div>
            <p className="font-semibold text-white">Accept kasih atas minat anda.</p>
            <p className="mt-1 text-sm leading-relaxed text-white/68">
              Kami telah menerima butiran anda untuk laluan <span className="text-white/85">{roles.find((r) => r.value === role)?.label}</span>.
              Pasukan kami akan menghubungi anda untuk langkah seterusnya.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/55">
              <Icon name="mail" size={14} aria-hidden="true" />
              Lebih suka e-mel? <a className="text-[#B7FF3C] underline decoration-[#B7FF3C]/30 underline-offset-4" href="mailto:hello@sekkito.com">hello@sekkito.com</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSend} className="mt-8 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/55">
            <Icon name="user-round" size={13} aria-hidden="true" />
            Name penuh
          </span>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12 rounded-xl border-white/12 bg-white/[0.05] px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus-visible:border-[#B7FF3C]/60 focus-visible:ring-[#B7FF3C]/20"
            placeholder="Name anda"
            autoComplete="name"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/55">
            <Icon name="mail" size={13} aria-hidden="true" />
            Address e-mel
          </span>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 rounded-xl border-white/12 bg-white/[0.05] px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus-visible:border-[#B7FF3C]/60 focus-visible:ring-[#B7FF3C]/20"
            placeholder="anda@contoh.com"
            autoComplete="email"
            required
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-white/55">Saya ingin</span>
        <RadioGroup
          value={role}
          onValueChange={(value) => {
            if (isRole(value)) setRole(value);
          }}
          aria-label="Pilih jenis rakan kongsi"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {roles.map((r) => (
            <label
              key={r.value}
              className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-xs font-medium text-white/70 transition has-[[data-checked]]:border-[#B7FF3C] has-[[data-checked]]:bg-[#B7FF3C]/15 has-[[data-checked]]:text-white hover:border-white/20"
            >
              <RadioGroupItem value={r.value} aria-label={r.label} />
              {r.label}
            </label>
          ))}
        </RadioGroup>
      </label>

      <label className="block">
        <span className="mb-2 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/55">
          <Icon name="message-square" size={13} aria-hidden="true" />
          Message <span className="normal-case tracking-normal text-white/30">(pilihan)</span>
        </span>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="min-h-28 resize-none rounded-xl border-white/12 bg-white/[0.05] px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus-visible:border-[#B7FF3C]/60 focus-visible:ring-[#B7FF3C]/20"
          placeholder="Ceritakan tentang perniagaan anda or cara anda ingin bekerjasama."
        />
      </label>

      {err && (
        <Alert variant="destructive" className="border-red-400/25 bg-red-400/10 text-red-200">
          <Icon name="circle-alert" aria-hidden="true" />
          <AlertTitle>{err}</AlertTitle>
          <AlertPenerangan>
            Anda masih boleh menghubungi kami di{" "}
            <a href={`mailto:hello@sekkito.com?subject=${encodeURIComponent("Minat menjadi rakan kongsi SEKKITO")}&body=${encodeURIComponent(`Nama: ${name}\nE-mel: ${email}\nJenis rakan kongsi: ${roles.find((item) => item.value === role)?.label}\n\n${message}`)}`}>
              hello@sekkito.com
            </a>.
          </AlertPenerangan>
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <Button
          type="submit"
          disabled={status === "loading"}
          size="lg"
          className="h-12 rounded-full bg-[#B7FF3C] px-7 text-sm font-semibold text-[#050505] hover:bg-[#D4FF7A]"
        >
          {status === "loading" ? <Icon name="loader-circle" size={16} className="animate-spin" aria-hidden="true" /> : <Icon name="send" size={16} aria-hidden="true" />}
          Bekerjasama dengan SEKKITO
        </Button>
        <p className="text-xs text-white/40">Dengan menghantar, anda bersetuju untuk dihubungi mengenai SEKKITO.</p>
      </div>
    </form>
  );
}
