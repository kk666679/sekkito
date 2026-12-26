import Link from "next/link";

export const metadata = { title: "Dasar Privasi — SEKKITO" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pb-24 pt-32 md:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Legal</p>
      <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] text-white md:text-5xl">Dasar Privasi</h1>
      <p className="mt-6 text-base leading-relaxed text-white/68">
        SEKKITO is committed to handling personal data responsibly and in line with applicable Malaysian Personal Data Protection Act (PDPA) principles. This page is a placeholder for the full privacy policy to be published before launch.
      </p>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-white/68">
        <section>
          <h2 className="text-base font-semibold text-white">What this policy will cover</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>What personal data we collect and why.</li>
            <li>How data is used for account, transaction, support and safety purposes.</li>
            <li>How we share data with merchants, drivers, service providers and processors when necessary to deliver services.</li>
            <li>Your choices, access and correction rights.</li>
            <li>Data retention, security safeguards and contact details.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-base font-semibold text-white">Contact</h2>
          <p className="mt-3">For privacy enquiries: <a className="text-[#B7FF3C]" href="mailto:privacy@sekkito.com">privacy@sekkito.com</a></p>
        </section>
      </div>
      <Link href="/" className="mt-12 inline-block text-sm text-[#B7FF3C]">← Back to SEKKITO</Link>
    </main>
  );
}
