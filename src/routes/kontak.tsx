import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Mail, MapPin, Phone } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/kontak")({
  head: () => ({
    meta: [
      { title: "Kontak — Kuliner Sejarah Bogor" },
      { name: "description", content: "Hubungi tim Kuliner Sejarah Bogor melalui formulir kontak." },
      { property: "og:title", content: "Kontak" },
      { property: "og:description", content: "Hubungi kami." },
    ],
  }),
  component: Kontak,
});

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Email tidak valid").max(255),
  message: z.string().trim().min(5, "Pesan minimal 5 karakter").max(1000),
});

function Kontak() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      const errs: Record<string, string> = {};
      r.error.issues.forEach((i) => { errs[i.path[0] as string] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    toast.success("Pesan terkirim — terima kasih!");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section className="container mx-auto px-5 py-16">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Kontak</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl font-black">
          Kirim <span className="text-gradient-gold">pesan</span>
        </h1>
      </Reveal>

      <div className="mt-12 grid lg:grid-cols-5 gap-10">
        <Reveal className="lg:col-span-2">
          <div className="space-y-6">
            <Info icon={<Mail className="h-4 w-4" />} title="Email" value="kelompok3@kulinerbogor.id" />
            <Info icon={<Phone className="h-4 w-4" />} title="Telepon" value="+62 251 0000 000" />
            <Info icon={<MapPin className="h-4 w-4" />} title="Lokasi" value="Bogor, Jawa Barat" />
            <div className="rounded-2xl glass p-6">
              <p className="font-display italic text-lg">"Setiap suapan adalah cerita."</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-3">
          <form onSubmit={submit} className="rounded-3xl border border-border bg-card p-8 space-y-5 shadow-warm">
            <Field label="Nama" error={errors.name}>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                maxLength={100}
              />
            </Field>
            <Field label="Email" error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                maxLength={255}
              />
            </Field>
            <Field label="Pesan" error={errors.message}>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                maxLength={1000}
              />
            </Field>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-warm px-6 py-3 text-sm font-semibold text-primary-foreground shadow-warm hover:scale-105 transition-transform"
            >
              Kirim Pesan <Send className="h-4 w-4" />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Info({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex items-start gap-4">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-warm text-primary-foreground shadow-glow">{icon}</span>
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">{title}</div>
        <div className="font-display text-lg">{value}</div>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
