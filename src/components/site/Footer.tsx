import { Instagram, Facebook, Youtube, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card/60">
      <div className="container mx-auto px-5 py-12 grid gap-8 md:grid-cols-3 items-start">
        <div>
          <h3 className="font-display text-2xl font-bold">Kuliner<span className="text-gradient-gold">Bogor</span></h3>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs">
            Mengangkat warisan rasa kota Bogor melalui cerita semur dan perkedel.
          </p>
        </div>
        <div className="md:text-center">
          <p className="font-display italic text-lg text-foreground/80">
            "Melestarikan rasa, menjaga sejarah."
          </p>
        </div>
        <div className="md:text-right">
          <div className="inline-flex gap-3">
            {[Instagram, Facebook, Youtube,].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="grid h-10 w-10 place-items-center rounded-full border border-border bg-background hover-lift hover:text-accent"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Kuliner Sejarah Bogor — Kelompok smoor pfrikadel
      </div>
    </footer>
  );
}
