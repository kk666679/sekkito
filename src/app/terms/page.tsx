import Link from "next/link";

export const metadata = { title: "Terma & Syarat — SEKKITO" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pb-24 pt-32 md:px-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Legal</p>
      <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] text-white md:text-5xl">Terms &amp; Conditions</h1>
      <p className="mt-6 text-base leading-relaxed text-white/68">
        These terms will govern use of the SEKKITO platform, including marketplace, ride and booking services. This page is a placeholder for the full terms to be published before launch.
      </p>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-white/68">
        <section>
          <h2 className="text-base font-semibold text-white">What these terms will cover</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Account eligibility, registration and responsibilities.</li>
            <li>Rules for customers, merchants, drivers and service providers.</li>
            <li>Orders, bookings, rides, cancellations, fees and payments.</li>
            <li>Acceptable use, disputes and limitation of liability.</li>
            <li>Changes to services and contact information.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-base font-semibold text-white">Contact</h2>
          <p className="mt-3">For enquiries: <a className="text-[#B7FF3C]" href="mailto:hello@sekkito.com">hello@sekkito.com</a></p>
        </section>
      </div>
      <Link href="/" className="mt-12 inline-block text-sm text-[#B7FF3C]">← Back to SEKKITO</Link>
    </main>
  );
}
