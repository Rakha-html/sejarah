import { useEffect, useState } from "react";

export function Loader() {
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHide(true), 900);
    return () => clearTimeout(t);
  }, []);
  if (hide) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-background animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="h-14 w-14 rounded-full border-4 border-secondary border-t-accent animate-spin" />
        <p className="font-display text-sm tracking-widest uppercase text-muted-foreground">Menyiapkan hidangan...</p>
      </div>
    </div>
  );
}
