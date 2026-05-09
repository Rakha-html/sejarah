import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/tim")({
  head: () => ({
    meta: [
      { title: "Tim — Kuliner Sejarah Bogor" },
      { name: "description", content: "Kelompok 3 — pengembang situs Kuliner Sejarah Bogor." },
      { property: "og:title", content: "Tim Kelompok 3" },
      { property: "og:description", content: "Anggota kelompok pengembang." },
    ],
  }),
  component: Tim,
});

const team = [
  { name: "Anggota 1", role: "Project Lead & Researcher", initial: "A1" },
  { name: "Anggota 2", role: "UI/UX Designer", initial: "A2" },
  { name: "Anggota 3", role: "Game Developer", initial: "A3" },
];

function Tim() {
  return (
    <section className="container mx-auto px-5 py-16">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Tim</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl font-black">
          Kelompok <span className="text-gradient-gold">3</span>
        </h1>
        <p className="mt-3 text-muted-foreground max-w-xl">
          Tiga orang di balik proyek warisan rasa Bogor ini.
        </p>
      </Reveal>

      <div className="mt-12 grid md:grid-cols-3 gap-6">
        {team.map((m, i) => (
          <Reveal key={m.name} delay={i * 120}>
            <article className="group relative rounded-3xl border border-border bg-card p-8 text-center overflow-hidden hover-lift">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: "radial-gradient(circle at 50% 0%, oklch(0.78 0.14 75 / 0.25), transparent 60%)" }} />
              <div className="relative">
                <div className="mx-auto h-28 w-28 rounded-full bg-gradient-warm grid place-items-center font-display text-3xl font-black text-primary-foreground shadow-glow group-hover:scale-110 transition-transform">
                  {m.initial}
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">{m.name}</h3>
                <p className="text-sm text-accent font-semibold mt-1">{m.role}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Bagian dari kelompok 3 — pelestari kisah kuliner Bogor.
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
