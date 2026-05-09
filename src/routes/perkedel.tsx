import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import perkedel from "@/assets/perkedel.jpg";
import semur from "@/assets/semur.jpg";
import bogor from "@/assets/bogor.jpg";
import hero from "@/assets/hero-kuliner.jpg";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/perkedel")({
  head: () => ({
    meta: [
      { title: "Sejarah Perkedel — Kuliner Bogor" },
      { name: "description", content: "Asal frikadeller Belanda hingga perkedel kentang khas Indonesia, beserta gallery dan fakta menarik." },
      { property: "og:title", content: "Sejarah Perkedel" },
      { property: "og:description", content: "Warisan perkedel di Indonesia." },
      { property: "og:image", content: perkedel },
    ],
  }),
  component: Perkedel,
});

function Perkedel() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const onS = () => setY(window.scrollY);
    window.addEventListener("scroll", onS);
    return () => window.removeEventListener("scroll", onS);
  }, []);

  return (
    <>
      <section className="relative h-[60vh] overflow-hidden">
        <img
          src={perkedel}
          alt="Perkedel"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: `translateY(${y * 0.3}px) scale(1.1)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/40 to-background" />
        <div className="relative container mx-auto px-5 h-full flex flex-col justify-end pb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Sejarah</p>
          <h1 className="mt-2 font-display text-5xl md:text-7xl font-black">
            <span className="text-gradient-gold">Perkedel</span>
          </h1>
        </div>
      </section>

      <section className="container mx-auto px-5 py-16 grid lg:grid-cols-2 gap-12">
        <Reveal>
          <h2 className="font-display text-3xl font-bold">Dari Frikadeller ke Meja Indonesia</h2>
          <div className="mt-4 space-y-4 text-muted-foreground">
            <p>
              Perkedel berasal dari <em>frikadeller</em>, hidangan daging cincang khas Eropa Utara.
              Saat tiba di Nusantara, daging diganti kentang — bahan yang lebih melimpah dan terjangkau.
            </p>
            <p>
              Hasilnya: gorengan kentang lembut beraroma pala dan bawang goreng, renyah di luar dan empuk di dalam.
            </p>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-2xl border border-border bg-card p-7 hover-lift">
            <h3 className="font-display text-2xl font-bold">Indonesia vs Belanda</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3"><span className="text-accent">●</span><span><strong>Belanda:</strong> daging giling sebagai bahan utama.</span></li>
              <li className="flex gap-3"><span className="text-accent">●</span><span><strong>Indonesia:</strong> kentang, daun seledri, dan rempah lokal.</span></li>
              <li className="flex gap-3"><span className="text-accent">●</span><span><strong>Bogor:</strong> sering hadir sebagai pendamping semur dan nasi kuning.</span></li>
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="container mx-auto px-5 pb-20">
        <Reveal>
          <h2 className="font-display text-3xl font-bold">Gallery</h2>
        </Reveal>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[perkedel, semur, hero, bogor].map((src, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="aspect-square overflow-hidden rounded-2xl border border-border hover-lift">
                <img src={src} alt={`gallery ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition-transform hover:scale-110 duration-700" />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-12 rounded-2xl glass p-8">
            <h3 className="font-display text-xl font-bold">Fakta Menarik</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Di sebagian wilayah Bogor, perkedel disajikan dengan taburan bawang goreng tambahan
              dan dimakan bersama kuah semur agar rasa pala terasa lebih dalam.
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
