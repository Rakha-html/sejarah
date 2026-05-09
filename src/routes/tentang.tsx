import { createFileRoute } from "@tanstack/react-router";
import bogor from "@/assets/bogor.jpg";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/tentang")({
  head: () => ({
    meta: [
      { title: "Tentang — Kuliner Sejarah Bogor" },
      { name: "description", content: "Bogor sebagai kota kuliner bersejarah, perpaduan budaya Belanda dan Nusantara." },
      { property: "og:title", content: "Tentang — Kuliner Bogor" },
      { property: "og:description", content: "Bogor sebagai kota kuliner bersejarah." },
    ],
  }),
  component: Tentang,
});

function Tentang() {
  return (
    <section className="container mx-auto px-5 py-16">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Tentang</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl font-black">
          Bogor, <span className="text-gradient-gold">kota rasa</span> bersejarah
        </h1>
      </Reveal>

      <div className="mt-12 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-border shadow-warm">
            <img src={bogor} alt="Pasar tradisional Bogor" loading="lazy" className="w-full h-auto" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Bogor — yang dahulu dikenal sebagai <em>Buitenzorg</em> di masa kolonial — bukan sekadar kota hujan.
              Ia adalah persinggungan dua dunia: dapur Eropa dan rempah Nusantara. Dari pertemuan itulah lahir
              cita rasa khas yang masih hidup hingga hari ini.
            </p>
            <p>
              <strong className="text-foreground">Semur</strong> menyerap pengaruh <em>smoor</em> Belanda,
              namun diterjemahkan ulang dengan kecap manis, pala, dan cengkeh khas Nusantara — menghasilkan
              kuah pekat yang manis-gurih, berbeda dari semua versi dunia.
            </p>
            <p>
              <strong className="text-foreground">Perkedel</strong> berasal dari <em>frikadeller</em>, dan
              menjadi pendamping legendaris yang nyaris selalu hadir di meja makan keluarga Bogor.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="mt-20 grid md:grid-cols-3 gap-6">
        {[
          { k: "1745", v: "Pendirian Buitenzorg" },
          { k: "300+", v: "Tahun warisan kuliner" },
          { k: "2", v: "Hidangan ikonik" },
        ].map((s, i) => (
          <Reveal key={s.k} delay={i * 100}>
            <div className="rounded-2xl glass p-8 text-center hover-lift">
              <div className="font-display text-5xl font-black text-gradient-gold">{s.k}</div>
              <div className="mt-2 text-sm uppercase tracking-widest text-muted-foreground">{s.v}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
