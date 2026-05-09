import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Gamepad2, Sparkles } from "lucide-react";
import hero from "@/assets/hero-kuliner.jpg";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kuliner Sejarah Bogor — Semur & Perkedel" },
      { name: "description", content: "Jelajahi warisan rasa khas Bogor: sejarah semur dan perkedel dalam pengalaman interaktif." },
    ],
  }),
  component: Home,
});

const phrases = ["Warisan Rasa Bogor.", "Sejarah dalam Setiap Suapan.", "Semur. Perkedel. Cerita."];

function Typing() {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [del, setDel] = useState(false);

  useEffect(() => {
    const cur = phrases[i];
    const t = setTimeout(() => {
      if (!del) {
        setText(cur.slice(0, text.length + 1));
        if (text.length + 1 === cur.length) setTimeout(() => setDel(true), 1400);
      } else {
        setText(cur.slice(0, text.length - 1));
        if (text.length - 1 === 0) {
          setDel(false);
          setI((i + 1) % phrases.length);
        }
      }
    }, del ? 35 : 70);
    return () => clearTimeout(t);
  }, [text, del, i]);

  return <span className="caret text-gradient-gold">{text}</span>;
}

function Home() {
  return (
    <>
      <section className="relative -mt-20 min-h-[100svh] overflow-hidden">
        <img
          src={hero}
          alt="Semur dan perkedel khas Bogor"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/30 to-transparent" />

        <div className="relative container mx-auto px-5 pt-40 pb-20 min-h-[100svh] flex flex-col justify-center">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-foreground/80">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Warisan Kota Hujan
            </span>
            <h1 className="mt-6 font-display text-5xl md:text-7xl lg:text-8xl font-black leading-[1.05] animate-fade-up">
              Kuliner <br />
              <span className="text-gradient-gold">Sejarah Bogor</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl animate-fade-up" style={{ animationDelay: "150ms" }}>
              Mengenal <strong className="text-foreground">Semur</strong> dan{" "}
              <strong className="text-foreground">Perkedel</strong> sebagai warisan rasa khas Bogor.
            </p>
            <p className="mt-3 font-display text-2xl md:text-3xl min-h-10">
              <Typing />
            </p>

            <div className="mt-10 flex flex-wrap gap-4 animate-fade-up" style={{ animationDelay: "300ms" }}>
              <Link
                to="/tentang"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-warm px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-warm transition-transform hover:scale-105"
              >
                Mulai Jelajah
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/game"
                className="group inline-flex items-center gap-2 rounded-full border border-accent/40 bg-card/60 backdrop-blur px-7 py-3.5 text-sm font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <Gamepad2 className="h-4 w-4" /> Main Game
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-muted-foreground animate-fade-in">
          scroll ↓
        </div>
      </section>

      <section className="container mx-auto px-5 py-24">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { t: "Semur Bogor", d: "Pengaruh Eropa berpadu rempah Nusantara dalam kuah pekat manis-gurih.", n: "01" },
            { t: "Perkedel", d: "Dari frikadel Belanda menjadi pendamping legendaris meja makan Indonesia.", n: "02" },
            { t: "Game Interaktif", d: "Tangkap semur & perkedel jatuh dari langit. Cocok untuk segala usia.", n: "03" },
          ].map((c, idx) => (
            <Reveal key={c.t} delay={idx * 120}>
              <div className="group h-full rounded-2xl border border-border bg-card p-7 hover-lift">
                <div className="font-display text-5xl text-gradient-gold">{c.n}</div>
                <h3 className="mt-4 font-display text-2xl font-bold">{c.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
