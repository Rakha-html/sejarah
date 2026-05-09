import { createFileRoute } from "@tanstack/react-router";
import semur from "@/assets/semur.jpg";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/semur")({
  head: () => ({
    meta: [
      { title: "Sejarah Semur — Kuliner Bogor" },
      { name: "description", content: "Asal-usul semur, pengaruh Eropa & Betawi, semur khas Bogor, dan timeline sejarahnya." },
      { property: "og:title", content: "Sejarah Semur" },
      { property: "og:description", content: "Warisan rasa semur khas Bogor." },
      { property: "og:image", content: semur },
    ],
  }),
  component: Semur,
});

const timeline = [
  { y: "Abad 17", t: "Smoor Belanda", d: "Teknik smoor — merebus daging perlahan dengan kaldu — tiba bersama VOC." },
  { y: "Abad 18", t: "Adaptasi Nusantara", d: "Kecap manis, pala, cengkeh, dan kayu manis disisipkan ke dalam resep." },
  { y: "Abad 19", t: "Semur Betawi & Bogor", d: "Lahir varian khas, dengan kuah lebih pekat dan rasa manis-gurih yang khas." },
  { y: "Kini", t: "Hidangan Ikonik", d: "Semur menjadi sajian wajib pada hari raya, hajatan, dan warisan keluarga." },
];

function Semur() {
  return (
    <section className="container mx-auto px-5 py-16">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Sejarah</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl font-black">
          <span className="text-gradient-gold">Semur</span> — kuah pekat sejarah
        </h1>
      </Reveal>

      <div className="mt-12 grid lg:grid-cols-5 gap-10 items-start">
        <Reveal className="lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-border shadow-warm hover-lift">
            <img src={semur} alt="Semur daging Bogor" loading="lazy" className="w-full h-auto" />
          </div>
        </Reveal>
        <div className="lg:col-span-3 grid gap-4">
          {[
            { t: "Asal-usul", d: "Berakar dari kata smoor (Belanda) yang berarti merebus dengan api kecil." },
            { t: "Pengaruh Eropa & Betawi", d: "Diadopsi pribumi, lalu dipertegas dengan kecap manis dan rempah lokal." },
            { t: "Semur Khas Bogor", d: "Dikenal lebih kaya rempah, dengan jejak pala dan cengkeh yang menonjol." },
            { t: "Fakta Unik", d: "Semur sempat disajikan dalam jamuan kenegaraan pertama Indonesia." },
          ].map((c, i) => (
            <Reveal key={c.t} delay={i * 80}>
              <div className="rounded-2xl border border-border bg-card p-6 hover-lift">
                <h3 className="font-display text-xl font-bold">{c.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-24">
        <Reveal>
          <h2 className="font-display text-3xl md:text-4xl font-black">Timeline Sejarah</h2>
        </Reveal>
        <div className="mt-8 relative">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-accent/60 via-border to-transparent" />
          <div className="space-y-8">
            {timeline.map((item, i) => (
              <Reveal key={item.y} delay={i * 100}>
                <div className={`relative md:grid md:grid-cols-2 md:gap-12 ${i % 2 ? "md:rtl" : ""}`}>
                  <div className={`pl-12 md:pl-0 ${i % 2 ? "md:text-left md:ltr" : "md:text-right"}`}>
                    <div className="font-display text-3xl text-gradient-gold">{item.y}</div>
                    <h3 className="font-display text-xl font-bold mt-1">{item.t}</h3>
                    <p className="text-sm text-muted-foreground mt-2 max-w-md md:ml-auto md:mr-0">
                      {item.d}
                    </p>
                  </div>
                  <span className="absolute left-2 md:left-1/2 top-2 -translate-x-1/2 h-4 w-4 rounded-full bg-gradient-gold shadow-glow" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
