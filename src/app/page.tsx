import { Icon } from "@/components/icons/Icon";
import { Reveal } from "@/components/Reveal";
import { PartnerForm } from "@/components/PartnerForm";
import { SiteFooter } from "@/components/SiteFooter";
import Image from "next/image";
import Link from "next/link";

const services = [
  {
    id: "shop",
    eyebrow: "SEK KITO SHOP",
    title: "Temui lebih banyak. Beli dengan lebih bijak.",
    desc: "Terokai pasaran luas yang menghubungkan pelanggan dengan peniaga dipercayai, jenama menarik dan keperluan harian.",
    href: "/local/",
    cta: "Teroka Beli-belah",
    color: "#B7FF3C",
    glow: "from-[#B7FF3C]/25",
    icon: "shopping-bag",
    features: [
      "Pasaran berbilang vendor & kedai dalam talian",
      "Carian pintar, penemuan dan penapisan",
      "Pembayaran selamat dan penjejakan pesanan",
      "Penilaian, ulasan dan promosi",
    ],
    mock: {
      label: "Marketplace",
      rows: [
        { name: "Keperluan Harian", meta: "120+ produk", price: "Dari RM 12" },
        { name: "Jenama Tempatan", meta: "Peniaga disahkan", price: "Baru tiba" },
        { name: "Tawaran Hangat", meta: "Tawaran terhad", price: "Sehingga 30%" },
      ],
    },
  },
  {
    id: "ride",
    eyebrow: "SEK KITO RIDE",
    title: "Perjalanan anda. Cara anda.",
    desc: "Hubungkan diri dengan perkhidmatan pengangkutan yang mudah dan temui cara bergerak yang lebih bijak.",
    href: "/ride/",
    cta: "Teroka Perjalanan",
    color: "#B7FF3C",
    glow: "from-[#B7FF3C]/25",
    icon: "car",
    features: [
      "Tempahan perjalanan dengan anggaran tambang jelas",
      "Status dan penjejakan perjalanan masa nyata",
      "Pelbagai kategori kenderaan",
      "Profil pemandu, penilaian dan sokongan",
    ],
    mock: {
      label: "Tempahan perjalanan",
      rows: [
        { name: "Lokasi jemputan", meta: "Lokasi semasa anda", price: "Tetap" },
        { name: "Destinasi", meta: "Ke mana?", price: "Pilih" },
        { name: "Perjalanan Standard", meta: "4 tempat duduk · 8 min", price: "RM 18.00" },
      ],
    },
  },
  {
    id: "book",
    eyebrow: "SEK KITO BOOK",
    title: "Jadikan setiap detik bermakna.",
    desc: "Temui, jadualkan dan tempah perkhidmatan, penginapan serta pengalaman melalui satu platform yang mudah.",
    href: "/stay/",
    cta: "Teroka Tempahan",
    color: "#16A37A",
    glow: "from-[#16A37A]/25",
    icon: "calendar-days",
    features: [
      "Penginapan, janji temu dan pengalaman",
      "Kalendar ketersediaan dan pengesahan",
      "Pembayaran dalam talian yang selamat",
      "Pengurusan tempahan dan ulasan",
    ],
    mock: {
      label: "Tempahan",
      rows: [
        { name: "City Stay", meta: "Kuala Lumpur · 2 tetamu", price: "RM 220/malam" },
        { name: "Wellness Session", meta: "Kemorrow · 10:00 AM", price: "Tersedia" },
        { name: "Local Alami", meta: "Weekend slots open", price: "Dari RM 45" },
      ],
    },
  },
  {
    id: "ecrl",
    eyebrow: "SEKKITO ECRL",
    title: "Pantai Timur, bersambung.",
    desc: "Ikuti koridor ECRL dan rancang perjalanan last-mile di sekitar stesen dari Kota Bharu ke KotaSAS.",
    href: "/ecrl/",
    cta: "Teroka ECRL",
    color: "#B7FF3C",
    glow: "from-[#B7FF3C]/25",
    icon: "tram-front",
    features: [
      "Panduan stesen dan zon jemputan",
      "Koridor Pantai Timur dari Kelantan ke Pahang",
      "Sambungan perjalanan last-mile ke setiap stesen",
      "Maklumat stesen sedia luar talian",
    ],
    mock: {
      label: "Stesen ECRL",
      rows: [
        { name: "KotaSAS", meta: "Pahang · Ekspres", price: "Aktif" },
        { name: "Kuala Terengganu", meta: "Terengganu", price: "Stesen" },
        { name: "Kota Bharu", meta: "Kelantan", price: "Stesen" },
      ],
    },
  },
];

const ecosystem = [
  { icon: "shopping-bag", label: "Beli-belah", color: "#B7FF3C", text: "Pesanan pasaran dan kedai peniaga." },
  { icon: "car", label: "Perjalanan", color: "#B7FF3C", text: "Permintaan pengangkutan dan sejarah perjalanan." },
  { icon: "calendar-hari", label: "Book", color: "#16A37A", text: "Stays, services and experience bookings." },
  { icon: "tram-front", label: "ECRL", color: "#D4FF7A", text: "Panduan stesen dan perjalanan koridor Pantai Timur." },
];

const audiences = [
  { icon: "user-round", title: "Pelanggan", desc: "Temui products, transportation and services in one place.", color: "#B7FF3C" },
  { icon: "store", title: "Peniaga", desc: "Launch digital storefronts and reach more customers.", color: "#B7FF3C" },
  { icon: "car", title: "Pemandu", desc: "Hubung with passengers and access ride opportunities.", color: "#16A37A" },
  { icon: "briefcase", title: "Penyedia Perkhidmatan", desc: "List services, manage availability and receive bookings.", color: "#A78BFA" },
];

const steps = [
  { n: "01", title: "Temui", desc: "Teroka produk, pengangkutan dan perkhidmatan boleh tempah.", icon: "search" },
  { n: "02", title: "Pilih", desc: "Pilih peniaga, pemandu atau penyedia perkhidmatan pilihan anda.", icon: "sparkles" },
  { n: "03", title: "Hubung", desc: "Lengkapkan pesanan, permintaan perjalanan atau tempahan anda.", icon: "credit-card" },
  { n: "04", title: "Alami", desc: "Jejak transaksi anda dan nikmati kemudahannya.", icon: "star" },
];

const capabilities = [
  { icon: "sparkles", title: "Penemuan diperibadikan", desc: "Paparkan produk, perjalanan dan tempahan relevan berdasarkan konteks dan pilihan anda." },
  { icon: "search", title: "Carian bersepadu", desc: "Cari apa yang anda perlukan merentasi perdagangan, mobiliti dan perkhidmatan dari satu tempat." },
  { icon: "map-pin", title: "Navigasi lancar", desc: "Bergerak antara Beli, Perjalanan dan Tempahan tanpa pengalaman terputus." },
  { icon: "clock", title: "Status masa nyata", desc: "Ikuti kemajuan pesanan, perjalanan dan tempahan dengan kemas kini status yang jelas." },
  { icon: "bell", title: "Pemberitahuan bersepadu", desc: "Kekal dimaklumkan dengan pengesahan, peringatan dan kemas kini akaun penting." },
  { icon: "lock", title: "Pengurusan akaun selamat", desc: "Urus profil, aktiviti dan pilihan anda dengan keutamaan pada privasi." },
];

const trust = [
  { icon: "badge-check", title: "Pendaftaran disahkan", desc: "Proses pendaftaran berstruktur untuk peniaga, pemandu dan penyedia perkhidmatan." },
  { icon: "lock", title: "Pengesahan selamat", desc: "Amalan perlindungan akaun direka untuk memastikan akses kekal selamat." },
  { icon: "receipt", title: "Rekod telus", desc: "Harga jelas, pengesahan dan sejarah transaksi yang boleh anda semak." },
  { icon: "clock", title: "Kemajuan boleh dijejak", desc: "Keterlihatan status pesanan, perjalanan dan tempahan pada setiap langkah." },
  { icon: "headphones", title: "Sokongan pelanggan", desc: "Saluran bantuan dibina mengikut keperluan sebenar pelanggan dan rakan kongsi." },
  { icon: "shield-check", title: "Pengendalian berhemah privasi", desc: "Pengendalian data direka dengan mengambil kira pertimbangan PDPA Malaysia." },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip bg-[#050505]">

      <main id="page-scroll" className="relative z-10">
        {/* HERO */}
        <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-6 pb-20 pt-32 md:px-10">
          <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
            <Image src="/assets/var.png" alt="" fill priority className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/40" />
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#050505] to-transparent" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl">
            <div className="max-w-4xl">
              <Reveal>
                <h1 className="max-w-4xl text-[clamp(2.8rem,8.5vw,6.6rem)] font-semibold leading-[0.94] tracking-[-0.04em] text-balance text-white">
                  Dunia Kito. Kito Punya.
                </h1>
              </Reveal>
              <Reveal>
                <p className="mt-4 text-xl font-medium text-[#B7FF3C] md:text-2xl">
                  Memperkenalkan SEK KITO.
                </p>
              </Reveal>
              <Reveal>
                <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/72 md:text-xl">
                  Dunia komuniti kita, kini bergabung dalam satu platform. Daripada membeli jenama kegemaran, menyokong perniagaan tempatan, meneroka destinasi menarik hingga menikmati pengalaman istimewa — semuanya kini lebih dekat, lebih mudah dan lebih bermakna.
                </p>
              </Reveal>
              <Reveal>
                <p className="mt-6 text-2xl font-semibold text-white md:text-3xl">
                  SEK KITO.{" "}
                  <span className="bg-gradient-to-r from-[#B7FF3C] via-[#D4FF7A] to-[#B7FF3C] bg-clip-text text-transparent">
                    Kito Bergabung.
                  </span>
                </p>
              </Reveal>
              <Reveal>
                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <a
                    href="#ecosystem"
                    className="group inline-flex items-center gap-2 rounded-full bg-[#B7FF3C] px-7 py-4 text-sm font-semibold text-primary-foreground transition hover:bg-[#D4FF7A]"
                  >
                    Teroka SEKKITO
                    <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
                  </a>
                  <a
                    href="#partner"
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/[0.09]"
                  >
                    Jadi Rakan Kongsi
                  </a>
                </div>
              </Reveal>
              <Reveal>
                <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
                  {[
                    { label: "Shop", icon: "shopping-bag", href: "#shop" },
                    { label: "Ride", icon: "car", href: "#ride" },
                    { label: "Book", icon: "calendar-hari", href: "#book" },
                    { label: "ECRL", icon: "tram-front", href: "#ecrl" },
                  ].map((s) => {
                    const icon = s.icon;
                    return (
                      <a key={s.label} href={s.href} className="group flex items-center gap-3 text-white/70 transition hover:text-white">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#B7FF3C] transition group-hover:border-[#B7FF3C]/40 group-hover:bg-[#B7FF3C]/10">
                          <Icon name={icon} size={17} />
                        </span>
                        <span className="text-sm font-medium tracking-[0.18em]">{s.label.toUpperCase()}</span>
                      </a>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-white/45 md:flex">
            <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
            <span className="flex h-10 w-6 items-start justify-center rounded-full border border-white/20 p-1">
              <span className="h-2 w-1 rounded-full bg-[#B7FF3C] animate-bounce" />
            </span>
          </div>
        </section>

        <div id="home" className="sr-only" aria-hidden="true" />
        {/* ECOSYSTEM STATEMENT */}
        <section id="ecosystem" className="border-y border-white/8 bg-[#0d1828]/70">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-4 md:px-10 md:py-20">
            {[
              { k: "3", v: "Perkhidmatan teras", d: "Perdagangan, mobiliti and tempahan." },
              { k: "1", v: "Account bersepadu", d: "Satu profil merentasi ekosistem." },
              { k: "∞", v: "Peluang", d: "Dibina untuk kehidupan harian and pertumbuhan." },
              { k: "MY", v: "Dibuat untuk Malaysia", d: "Direka mengikut keperluan tempatan." },
            ].map((s) => (
              <Reveal key={s.v}>
                <div>
                  <p className="text-3xl font-semibold tracking-tight text-white">{s.k}</p>
                  <p className="mt-2 text-sm font-medium text-white/85">{s.v}</p>
                  <p className="mt-1 text-sm text-white/45">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
        {/* SERVICE SECTIONS */}
        {services.map((s, idx) => {
          const icon = s.icon;
          const reverse = idx % 2 === 1;
          return (
            <section id={s.id} key={s.id} className="relative mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
              <div className={`grid items-center gap-12 lg:grid-cols-2 lg:gap-16 ${reverse ? "" : ""}`}>
                <div className={reverse ? "lg:order-2" : ""}>
                  <Reveal>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: s.color }}>
                      {s.eyebrow}
                    </p>
                  </Reveal>
                  <Reveal>
                    <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-balance text-white md:text-6xl">
                      {s.title}
                    </h2>
                  </Reveal>
                  <Reveal>
                    <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/68">{s.desc}</p>
                  </Reveal>
                  <Reveal>
                    <ul className="mt-8 space-y-4">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-start gap-3 text-sm text-white/78">
                          <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full" style={{ backgroundColor: s.color }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                  <Reveal>
                    <Link
                      href={s.href}
                      className="group mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.05]"
                    >
                      {s.cta}
                      <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
                    </Link>
                  </Reveal>
                </div>

                <Reveal className={reverse ? "lg:order-1" : ""}>
                  <div className="relative">
                    <div className={`absolute -inset-8 rounded-[3rem] bg-gradient-to-br ${s.glow} to-transparent blur-2xl`} />
                    <div className="glass-strong relative overflow-hidden rounded-[2rem] p-6 pt-20 md:p-8 md:pt-24">
                      <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full blur-3xl" style={{ backgroundColor: `${s.color}22` }} />
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: `${s.color}22`, color: s.color }}>
                            <Icon name={icon} size={20} />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">{s.mock.label}</p>
                            <p className="text-xs text-white/45">SEKKITO {s.eyebrow.replace("SEKKITO ", "")}</p>
                          </div>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
                          Pratonton langsung
                        </span>
                      </div>

                      <div className="mt-6 space-y-3">
                        {s.mock.rows.map((r) => (
                          <div key={r.name} className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[#0f1b2d]/70 px-4 py-4">
                            <div className="flex items-center gap-4">
                              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-white/12 to-white/[0.02] ring-1 ring-white/10" />
                              <div>
                                <p className="text-sm font-medium text-white">{r.name}</p>
                                <p className="text-xs text-white/45">{r.meta}</p>
                              </div>
                            </div>
                            <span className="text-xs font-medium" style={{ color: s.color }}>{r.price}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-4">
                        <div>
                          <p className="text-xs text-white/45">Dikuasakan oleh satu akaun SEKKITO</p>
                          <p className="mt-1 text-sm text-white/80">Selamat, bersambung and ringkas.</p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: `${s.color}22`, color: s.color }}>
                          <Icon name="arrow-right" size={16} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}

        {/* ECRL CORRIDOR */}
        <section id="ecrl-corridor" className="relative overflow-hidden border-y border-white/8 bg-[#0b1524]">
          <div className="pointer-events-none absolute left-[10%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[#B7FF3C]/10 blur-[130px]" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">            <Reveal>
              <div className="relative mx-auto max-w-[620px]">
                <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-[#B7FF3C]/18 to-transparent blur-2xl" />
                <div className="glass-strong relative overflow-hidden rounded-[2rem] p-8 md:p-10">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B7FF3C]/15 text-[#B7FF3C]"><svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 3h8l2 5v8l-2 2-2-2H10l-2 2-2-2V8l2-5Z"/><path d="M6 8h12M10 16h4"/></svg></span>
                    <div><p className="text-sm font-semibold text-white">Koridor ECRL</p><p className="text-xs text-white/50">Kelantan · Terengganu · Pahang</p></div>
                  </div>
                  <div className="mt-8 space-y-3">
                    {["Kota Bharu","Tunjong","Kuala Terengganu","Kuantan","KotaSAS"].map((s,i)=>(
                      <div key={s} className="flex items-center gap-3">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#B7FF3C]" style={{opacity:1-i*0.15}} />
                        <span className="text-sm text-white/75">{s}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-white/10">
                    <Image src="/assets/penyu.jpg" alt="Penyu di pantai timur" width={700} height={700} className="h-40 w-full object-cover" />
                  </div>
                </div>
              </div>
            </Reveal>
            <div>
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">SEKKITO ECRL</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Dibina di sepanjang
                  <span className="block bg-gradient-to-r from-[#B7FF3C] to-[#D4FF7A] bg-clip-text text-transparent">koridor Pantai Timur.</span>
                </h2>
              </Reveal>
              <Reveal>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/68">
                  SEKKITO menghubungkan maklumat stesen, pergerakan tempatan dan perjalanan last-mile merentasi rangkaian ECRL — dari Kota Bharu ke KotaSAS.
                </p>
              </Reveal>
              <Reveal>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["Kota Bharu", "Tunjong", "Jerteh", "Kuala Terengganu", "Kuantan", "KotaSAS"].map((name) => (
                    <span key={name} className="rounded-full border border-[#B7FF3C]/18 bg-[#B7FF3C]/[0.07] px-3 py-1.5 text-xs font-medium text-[#b8ecf7]">
                      {name}
                    </span>
                  ))}
                </div>
              </Reveal>
              <Reveal>
                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <Link href="/ecrl/" className="group inline-flex items-center gap-2 rounded-full bg-[#B7FF3C] px-7 py-4 text-sm font-semibold text-primary-foreground transition hover:bg-[#D4FF7A]">
                    Teroka ECRL stations
                    <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
                  </Link>
                  <Link href="/ride/" className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/[0.09]">
                    Tempah perjalanan last-mile
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ONE ACCOUNT */}
        <section className="relative overflow-hidden border-y border-white/8 bg-[#0b1524]">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#B7FF3C]/10 blur-[120px]" />
          <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
            <div className="mx-auto max-w-3xl text-center">
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Ekosistem Bersepadu</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Satu akaun. <span className="text-white/45">Peluang tanpa had.</span>
                </h2>
              </Reveal>
              <Reveal>
                <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/68">
                  Move between Shop, Ride and Book without navigating disconnected platforms. SEKKITO brings everyday services into one connected experience.
                </p>
              </Reveal>
            </div>

            <div className="mt-16 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
              <div className="space-y-4">
                {ecosystem.slice(0, 2).map((e) => {
                  const icon = e.icon;
                  return (
                    <Reveal key={e.label}>
                      <div className="glass rounded-3xl p-6">
                        <div className="flex items-start gap-4">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${e.color}1f`, color: e.color }}>
                            <Icon name={icon} size={20} />
                          </span>
                          <div>
                            <p className="text-base font-semibold text-white">{e.label}</p>
                            <p className="mt-1 text-sm leading-relaxed text-white/60">{e.text}</p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>

              <Reveal>
                <div className="relative mx-auto flex max-w-[340px] flex-col items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#B7FF3C]/14 blur-3xl" />
                  <div className="glass-strong relative flex aspect-square w-full flex-col items-center justify-center rounded-full p-8 text-center">
                    <div className="relative">
                      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#050505]/70 text-[#B7FF3C] ring-1 ring-[#B7FF3C]/35 backdrop-blur">
                        <span className="h-3 w-3 rounded-full bg-[#B7FF3C] shadow-[0_0_24px_rgba(183,255,60,0.9)]" />
                      </span>
                      <p className="mt-5 text-lg font-semibold tracking-[0.18em] text-white">SEKKITO</p>
                      <p className="mt-2 text-sm text-white/60">Satu akaun bersepadu</p>
                      <div className="mt-6 flex justify-center gap-3">
                        {(["shopping-bag", "car", "calendar-hari"] as const).map((name) => (
                          <span key={name} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-white/75 ring-1 ring-white/10">
                            <Icon name={name} size={15} />
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              <div className="space-y-4">
                {ecosystem.slice(2).map((e) => {
                  const icon = e.icon;
                  return (
                    <Reveal key={e.label}>
                      <div className="glass rounded-3xl p-6">
                        <div className="flex items-start gap-4">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${e.color}1f`, color: e.color }}>
                            <Icon name={icon} size={20} />
                          </span>
                          <div>
                            <p className="text-base font-semibold text-white">{e.label}</p>
                            <p className="mt-1 text-sm leading-relaxed text-white/60">{e.text}</p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
                <Reveal>
                  <div className="glass rounded-3xl p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/45">Termasuk merentasi ekosistem</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {["Profile bersepadu", "Sejarah transaksi", "Notification", "Sokongan pelanggan", "Sedia ganjaran"].map((t) => (
                        <span key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/72">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>
        {/* BUSINESS ECOSYSTEM */}
        <section id="about" className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Ekosistem SEKKITO</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Lebih daripada platform.
                  <span className="block text-white/45">Peluang untuk berkembang.</span>
                </h2>
              </Reveal>
            </div>
            <Reveal>
              <p className="max-w-xl text-lg leading-relaxed text-white/68 lg:justify-self-end">
                SEKKITO brings customers, merchants, drivers and service providers together in one trusted digital ecosystem built for everyday convenience and business growth.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {audiences.map((a) => {
              const icon = a.icon;
              return (
                <Reveal key={a.title}>
                  <div className="glass group h-full rounded-[1.75rem] p-7 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.08]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${a.color}1a`, color: a.color }}>
                      <Icon name={icon} size={22} />
                    </span>
                    <h3 className="mt-6 text-xl font-semibold text-white">{a.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/62">{a.desc}</p>
                    <div className="mt-8 h-px w-full bg-gradient-to-r from-white/15 to-transparent" />
                    <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-white/35">SEKKITO for {a.title.toLowerCase()}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal>
            <div className="mt-10">
              <a href="#partner" className="group inline-flex items-center gap-2 text-sm font-semibold text-[#B7FF3C] transition hover:text-[#7de8fa]">
                Sertai ekosistem SEKKITO
                <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
              </a>
            </div>
          </Reveal>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-y border-white/8 bg-[#0d1828]/60">
          <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Cara SEKKITO berfungsi</p>
            </Reveal>
            <Reveal>
              <h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                Ringkas secara reka bentuk.
                <span className="text-white/45"> Berkuasa secara semula jadi.</span>
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {steps.map((step) => {
                const icon = step.icon;
                return (
                  <Reveal key={step.n}>
                    <div className="relative h-full rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-7">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-[0.2em] text-[#B7FF3C]">{step.n}</span>
                        <Icon name={icon} size={18} className="text-white/35" />
                      </div>
                      <h3 className="mt-8 text-2xl font-semibold text-white">{step.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-white/62">{step.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* SMART EXPERIENCE */}
        <section className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Pengalaman digital pintar</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Dibina mengikut cara anda hidup.
                </h2>
              </Reveal>
              <Reveal>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-white/68">
                  Thoughtful features that make discovery, movement and booking feel natural — without adding complexity.
                </p>
              </Reveal>
              <Reveal>
                <div className="glass mt-10 rounded-3xl p-6">
                  <p className="text-sm font-medium text-white">Direka untuk detik harian</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/58">
                    Dari a quick ride to a planned stay or a daily purchase, SEKKITO keeps the experience clear, connected and reliable.
                  </p>
                  <Link href="/icons/" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#B7FF3C] hover:text-[#7de8fa]">
                    Teroka ikon SVG <Icon name="arrow-right" size={14} />
                  </Link>
                </div>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {capabilities.map((c) => {
                const icon = c.icon;
                return (
                  <Reveal key={c.title}>
                    <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-6">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7FF3C]/12 text-[#B7FF3C]">
                        <Icon name={icon} size={18} />
                      </span>
                      <h3 className="mt-5 text-base font-semibold text-white">{c.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/60">{c.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* TRUST */}
        <section className="border-y border-white/8 bg-[#0b1524]">
          <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
            <div className="mx-auto max-w-3xl text-center">
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Kepercayaan, keselamatan & ketelusan</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Platform yang dibina atas keyakinan.
                </h2>
              </Reveal>
              <Reveal>
                <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/68">
                  SEKKITO is designed with the clarity, safeguards and support people expect from a modern digital platform.
                </p>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {trust.map((t) => {
                const icon = t.icon;
                return (
                  <Reveal key={t.title}>
                    <div className="glass flex gap-4 rounded-3xl p-6">
                      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-[#16A37A]/12 text-[#16A37A]">
                        <Icon name={icon} size={19} />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-white">{t.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/60">{t.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
        {/* FOR BUSINESS / PARTNER */}
        <section id="business" className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
            <div>
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">SEKKITO for Business</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Grow your business with SEKKITO.
                </h2>
              </Reveal>
              <Reveal>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/68">
                  Bring your business into a connected digital ecosystem. Reach customers, showcase your services and unlock new opportunities.
                </p>
              </Reveal>

              <div className="mt-10 space-y-4">
                {[
                  { icon: "store", title: "Jadi Peniaga", desc: "Senaraikan produk, urus pesanan dan kembangkan kedai digital anda." },
                  { icon: "car", title: "Jadi Pemandu", desc: "Akses peluang perjalanan dan berhubung dengan penumpang dalam perjalanan." },
                  { icon: "briefcase", title: "Jadi Penyedia Perkhidmatan", desc: "Tawarkan perkhidmatan, urus ketersediaan dan terima tempahan dengan mudah." },
                ].map((p) => {
                  const icon = p.icon;
                  return (
                    <Reveal key={p.title}>
                      <div className="flex gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-5">
                        <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-[#B7FF3C]/10 text-[#B7FF3C] ring-1 ring-white/10">
                          <Icon name={icon} size={20} />
                        </span>
                        <div>
                          <p className="font-semibold text-white">{p.title}</p>
                          <p className="mt-1 text-sm leading-relaxed text-white/60">{p.desc}</p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>

<Reveal>
               <div id="partner" className="glass-strong rounded-[2rem] p-7 md:p-8">
                <div className="mb-6 overflow-hidden rounded-2xl ring-1 ring-white/10">
                  <Image src="/assets/wau.jpg" alt="Wau tradisional Malaysia" width={1602} height={1068} className="h-36 w-full object-cover" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B7FF3C]">Bekerjasama dengan SEKKITO</p>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white">Register your interest</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  Tell us how you want to grow with SEKKITO. We&apos;ll reach out with next steps.
                </p>
                <PartnerForm />
              </div>
            </Reveal>
          </div>
        </section>

        {/* APP SHOWCASE */}
        <section id="get-started" className="relative overflow-hidden border-y border-white/8 bg-[#0d1828]/70">
          <div className="pointer-events-none absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-[#B7FF3C]/10 blur-[140px]" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:px-10 lg:grid-cols-2 lg:py-32">
            <div>
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">The SEKKITO App</p>
              </Reveal>
              <Reveal>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-balance text-white md:text-6xl">
                  Your entire world.
                  <span className="block text-white/45">In your pocket.</span>
                </h2>
              </Reveal>
              <Reveal>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/68">
                  Shop, ride and book from one beautifully simple app. Designed for speed, clarity and everyday convenience.
                </p>
              </Reveal>
              <Reveal>
                <div className="mt-10 flex flex-wrap gap-4">
                  <a
                    href="#partner"
                    className="inline-flex items-center gap-3 rounded-2xl border border-white/14 bg-white/[0.05] px-5 py-3.5 transition hover:bg-white/[0.09]"
                  >
                    <Image src="/icons/brand/apple.svg" alt="" width={209} height={256} aria-hidden="true" className="h-[22px] w-auto brightness-0 invert" />
                    <span className="text-left">
                      <span className="block text-[10px] uppercase tracking-[0.14em] text-white/45">Akan datang on</span>
                      <span className="block text-sm font-semibold text-white">App Store</span>
                    </span>
                  </a>
                  <a
                    href="#partner"
                    className="inline-flex items-center gap-3 rounded-2xl border border-white/14 bg-white/[0.05] px-5 py-3.5 transition hover:bg-white/[0.09]"
                  >
                    <Image src="/icons/brand/google-play.svg" alt="" width={466} height={512} aria-hidden="true" className="h-5 w-auto" />
                    <span className="text-left">
                      <span className="block text-[10px] uppercase tracking-[0.14em] text-white/45">Akan datang on</span>
                      <span className="block text-sm font-semibold text-white">Google Play</span>
                    </span>
                  </a>
                </div>
              </Reveal>
              <Reveal>
                <p className="mt-5 text-sm text-white/45">Be the first to know when SEKKITO launches. <a href="#partner" className="text-[#B7FF3C] underline decoration-[#B7FF3C]/30 underline-offset-4">Join the waitlist</a>.</p>
              </Reveal>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
                  <Image src="/assets/var.png" alt="Varian pengalaman SEKKITO" width={1672} height={941} className="h-28 w-full object-cover" />
                </div>
                <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
                  <Image src="/assets/sekkito.png" alt="Aplikasi SEKKITO" width={1672} height={941} className="h-28 w-full object-cover" />
                </div>
              </div>
            </div>

            <Reveal>
              <div className="relative mx-auto flex max-w-[560px] items-end justify-center gap-4 md:gap-6">
                <div className="absolute inset-x-10 bottom-8 h-24 rounded-full bg-[#B7FF3C]/20 blur-3xl" />
                {/* Phone 1 */}
                <div className="relative w-[42%] translate-y-6 rotate-[-6deg] rounded-[2.2rem] border border-white/12 bg-[#0f1b2d] p-2.5 shadow-2xl shadow-black/40">
                  <div className="rounded-[1.7rem] bg-[#121f33] p-4">
                    <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/15" />
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#B7FF3C]">Ride</p>
                    <p className="mt-2 text-sm font-semibold text-white">Ke mana?</p>
                    <div className="mt-4 space-y-2">
                      <div className="rounded-xl bg-white/[0.05] p-3 text-[11px] text-white/65">Ambil location</div>
                      <div className="rounded-xl bg-white/[0.05] p-3 text-[11px] text-white/65">Destination</div>
                    </div>
                    <div className="mt-4 rounded-xl bg-[#B7FF3C] px-3 py-2.5 text-center text-[11px] font-semibold text-primary-foreground">Confirm ride</div>
                  </div>
                </div>
                {/* Phone 2 (center) */}
                <div className="relative z-10 w-[48%] rounded-[2.4rem] border border-white/15 bg-[#0f1b2d] p-2.5 shadow-2xl shadow-black/50">
                  <div className="rounded-[1.85rem] bg-[#121f33] p-4">
                    <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/15" />
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">SEKKITO</p>
                      <span className="h-7 w-7 rounded-full bg-[#B7FF3C]/20" />
                    </div>
                    <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-white/45">Your world, connected</p>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {[
                        { l: "Shop", c: "#B7FF3C" },
                        { l: "Ride", c: "#B7FF3C" },
                        { l: "Book", c: "#16A37A" },
                      ].map((x) => (
                        <div key={x.l} className="rounded-xl p-3 text-center" style={{ backgroundColor: `${x.c}18` }}>
                          <div className="mx-auto h-6 w-6 rounded-lg" style={{ backgroundColor: `${x.c}35` }} />
                          <p className="mt-2 text-[10px] font-medium text-white/80">{x.l}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 space-y-2">
                      {["Order in progress", "Ride arriving soon"].map((r) => (
                        <div key={r} className="flex items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2.5">
                          <span className="text-[11px] text-white/72">{r}</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-[#16A37A]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Phone 3 */}
                <div className="relative w-[42%] translate-y-6 rotate-[6deg] rounded-[2.2rem] border border-white/12 bg-[#0f1b2d] p-2.5 shadow-2xl shadow-black/40">
                  <div className="rounded-[1.7rem] bg-[#121f33] p-4">
                    <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/15" />
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#16A37A]">Book</p>
                    <p className="mt-2 text-sm font-semibold text-white">Plan your stay</p>
                    <div className="mt-4 grid grid-cols-4 gap-1.5">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className={`aspect-square rounded-md ${i === 7 || i === 8 ? "bg-[#16A37A]/50" : "bg-white/[0.06]"}`} />
                      ))}
                    </div>
                    <div className="mt-4 rounded-xl bg-[#16A37A] px-3 py-2.5 text-center text-[11px] font-semibold text-white">Check availability</div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
        {/* FINAL CTA */}
        <section className="relative overflow-hidden px-6 py-28 md:px-10 md:py-36">
          <div className="pointer-events-none absolute inset-0">
            <Image src="/assets/batik.jpg" alt="" fill className="object-cover opacity-[0.07]" aria-hidden />
            <div className="absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B7FF3C]/12 blur-[140px]" />
            <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 opacity-30">
            </div>
            <div className="absolute left-[18%] top-1/3 h-[220px] w-[220px] rounded-full bg-[#B7FF3C]/10 blur-[90px]" />
            <div className="absolute right-[18%] top-1/2 h-[220px] w-[220px] rounded-full bg-[#16A37A]/10 blur-[90px]" />
          </div>
          <div className="relative mx-auto max-w-4xl text-center">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">The future of everyday life</p>
            </Reveal>
            <Reveal>
              <h2 className="mt-6 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-balance text-white md:text-7xl">
                One platform.
                <span className="block bg-gradient-to-r from-[#B7FF3C] to-[#B7FF3C] bg-clip-text text-transparent">
                  A world of possibilities.
                </span>
              </h2>
            </Reveal>
            <Reveal>
              <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-white/68 md:text-xl">
                Alami a smarter, more connected way to shop, move and book.
              </p>
            </Reveal>
            <Reveal>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <a href="#partner" className="group inline-flex items-center gap-2 rounded-full bg-[#B7FF3C] px-8 py-4 text-sm font-semibold text-primary-foreground transition hover:bg-[#D4FF7A]">
                  Get Started
                  <Icon name="arrow-right" size={16} className="transition group-hover:translate-x-1" />
                </a>
                <a href="#business" className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-8 py-4 text-sm font-semibold text-white transition hover:bg-white/[0.09]">
                  Jadi Rakan Kongsi
                </a>
              </div>
            </Reveal>
            <Reveal>
              <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs uppercase tracking-[0.22em] text-white/40">
                <span>Shop</span>
                <span className="h-1 w-1 rounded-full bg-[#B7FF3C]" />
                <span>Ride</span>
                <span className="h-1 w-1 rounded-full bg-[#B7FF3C]" />
                <span>Book</span>
                <span className="h-1 w-1 rounded-full bg-[#B7FF3C]" />
                <span>ECRL</span>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
