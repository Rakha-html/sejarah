import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { Play, RotateCcw, Volume2, VolumeX, Trophy, Heart, Pause, Zap, Snowflake, Flame, Star } from "lucide-react";

export const Route = createFileRoute("/game")({
  head: () => ({
    meta: [
      { title: "Mini Game — Tangkap Makanan Tradisional" },
      { name: "description", content: "Game interaktif: tangkap semur dan perkedel dengan nyawa, combo, dan power-up." },
      { property: "og:title", content: "Mini Game Kuliner Bogor" },
      { property: "og:description", content: "Tangkap semur & perkedel dengan keranjang!" },
    ],
  }),
  component: GamePage,
});

type ItemType = "semur" | "perkedel" | "bomb" | "freeze" | "double" | "heart";
type Item = { id: number; x: number; y: number; type: ItemType; speed: number };
type Float = { id: number; x: number; y: number; text: string; color: string; born: number };
type Particle = { id: number; x: number; y: number; vx: number; vy: number; color: string; born: number };

const W = 800;
const H = 540;
const GAME_TIME = 60;
const MAX_LIVES = 3;

const BASKETS = {
  small:  { w: 100, label: "Kecil",  desc: "Nilai 2× lebih besar", mult: 2 },
  medium: { w: 150, label: "Sedang", desc: "Seimbang",            mult: 1.5 },
  large:  { w: 220, label: "Besar",  desc: "Mudah, nilai normal",  mult: 1 },
} as const;
type BasketSize = keyof typeof BASKETS;

function beep(freq: number, dur = 0.08, type: OscillatorType = "sine", vol = 0.2) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, dur * 1000);
  } catch {}
}

function GamePage() {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [time, setTime] = useState(GAME_TIME);
  const [lives, setLives] = useState(MAX_LIVES);
  const [combo, setCombo] = useState(0);
  const [level, setLevel] = useState(1);
  const [basketSize, setBasketSize] = useState<BasketSize>("medium");
  const basketW = BASKETS[basketSize].w;
  const basketMult = BASKETS[basketSize].mult;
  const [items, setItems] = useState<Item[]>([]);
  const [floats, setFloats] = useState<Float[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [basketX, setBasketX] = useState(W / 2 - basketW / 2);
  const [muted, setMuted] = useState(false);
  const [freezeUntil, setFreezeUntil] = useState(0);
  const [doubleUntil, setDoubleUntil] = useState(0);
  const [shake, setShake] = useState(0);
  const [levelUp, setLevelUp] = useState<string | null>(null);
  const idRef = useRef(0);
  const fIdRef = useRef(0);
  const pIdRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBest(parseInt(localStorage.getItem("kbgr_best") || "0", 10));
  }, []);

  const reset = useCallback(() => {
    setScore(0);
    setTime(GAME_TIME);
    setLives(MAX_LIVES);
    setCombo(0);
    setLevel(1);
    setItems([]);
    setFloats([]);
    setParticles([]);
    setFreezeUntil(0);
    setDoubleUntil(0);
    setPaused(false);
  }, []);

  // recenter basket whenever its width changes
  useEffect(() => {
    setBasketX(W / 2 - basketW / 2);
  }, [basketW]);

  const start = () => {
    reset();
    setRunning(true);
  };

  const addFloat = (x: number, y: number, text: string, color: string) => {
    setFloats((f) => [...f, { id: fIdRef.current++, x, y, text, color, born: Date.now() }]);
  };
  const burst = (x: number, y: number, color: string) => {
    const arr: Particle[] = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 3;
      arr.push({ id: pIdRef.current++, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, born: Date.now() });
    }
    setParticles((p) => [...p, ...arr]);
  };

  // level scaling
  useEffect(() => {
    const newLevel = Math.min(5, 1 + Math.floor(score / 25));
    if (newLevel > level) {
      setLevel(newLevel);
      setLevelUp(`LEVEL ${newLevel}!`);
      if (!muted) beep(1200, 0.3, "square", 0.18);
      setTimeout(() => setLevelUp(null), 1400);
    }
  }, [score, level, muted]);

  // game loop
  useEffect(() => {
    if (!running || paused) return;
    let raf = 0;
    const tick = () => {
      const now = Date.now();
      const isFrozen = now < freezeUntil;
      const isDouble = now < doubleUntil;
      const speedMul = isFrozen ? 0.25 : 1;

      // particles
      setParticles((prev) => prev
        .map((p) => ({ ...p, x: p.x + p.vx, y: p.y + p.vy + 0.2, vy: p.vy + 0.2 }))
        .filter((p) => now - p.born < 700));

      // floats
      setFloats((prev) => prev.filter((f) => now - f.born < 900));

      setItems((prev) => {
        const next: Item[] = [];
        for (const it of prev) {
          const ny = it.y + it.speed * speedMul;
          const caught = ny > H - 70 && it.x + 40 > basketX && it.x < basketX + basketW;
          if (caught) {
            const cx = it.x + 20;
            const cy = H - 70;
            if (it.type === "bomb") {
              if (!muted) beep(120, 0.25, "sawtooth", 0.28);
              setLives((l) => l - 1);
              setCombo(0);
              setShake(Date.now());
              burst(cx, cy, "oklch(0.58 0.20 25)");
              addFloat(cx, cy, "−1 ❤", "oklch(0.65 0.22 25)");
            } else if (it.type === "freeze") {
              if (!muted) beep(900, 0.2, "sine", 0.2);
              setFreezeUntil(Date.now() + 4000);
              burst(cx, cy, "oklch(0.78 0.13 220)");
              addFloat(cx, cy, "FREEZE!", "oklch(0.75 0.15 220)");
            } else if (it.type === "double") {
              if (!muted) beep(1100, 0.2, "triangle", 0.2);
              setDoubleUntil(Date.now() + 5000);
              burst(cx, cy, "oklch(0.65 0.22 25)");
              addFloat(cx, cy, "2× SCORE!", "oklch(0.65 0.22 25)");
            } else if (it.type === "heart") {
              if (!muted) beep(1000, 0.15, "sine", 0.2);
              setLives((l) => Math.min(MAX_LIVES, l + 1));
              burst(cx, cy, "oklch(0.65 0.22 25)");
              addFloat(cx, cy, "+1 ❤", "oklch(0.65 0.22 25)");
            } else {
              const base = it.type === "semur" ? 2 : 1;
              setCombo((c) => {
                const nc = c + 1;
                const mult = (isDouble ? 2 : 1) * (nc >= 10 ? 3 : nc >= 5 ? 2 : 1);
                const gained = Math.round(base * mult * basketMult);
                setScore((s) => s + gained);
                addFloat(cx, cy, `+${gained}${mult > 1 ? ` ×${mult}` : ""}`, "oklch(0.80 0.15 80)");
                return nc;
              });
              if (!muted) beep(it.type === "semur" ? 660 : 880, 0.06, "triangle", 0.16);
              burst(cx, cy, it.type === "semur" ? "oklch(0.45 0.10 50)" : "oklch(0.80 0.15 85)");
            }
            continue;
          }
          if (ny > H + 40) {
            // missed food only breaks combo (no life loss — more forgiving)
            if (it.type === "semur" || it.type === "perkedel") {
              setCombo(0);
              if (!muted) beep(220, 0.15, "sawtooth", 0.18);
              addFloat(it.x + 20, H - 30, "MISS", "oklch(0.65 0.22 25)");
            }
            continue;
          }
          next.push({ ...it, y: ny });
        }
        // spawn — frequency scales with level
        const spawnRate = 0.035 + level * 0.008;
        if (Math.random() < spawnRate) {
          const r = Math.random();
          let type: ItemType;
          if (r < 0.04) type = "heart";
          else if (r < 0.10) type = "freeze";
          else if (r < 0.16) type = "double";
          else if (r < 0.23) type = "bomb";
          else if (r < 0.58) type = "semur";
          else type = "perkedel";
          next.push({
            id: idRef.current++,
            x: Math.random() * (W - 40),
            y: -40,
            type,
            speed: 1.8 + level * 0.35 + Math.random() * 1.4,
          });
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, paused, basketX, basketW, basketMult, muted, level, freezeUntil, doubleUntil]);

  // timer
  useEffect(() => {
    if (!running || paused) return;
    const t = setInterval(() => setTime((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, [running, paused]);

  // game over
  useEffect(() => {
    if (running && (time <= 0 || lives <= 0)) {
      setRunning(false);
      if (score > best) {
        setBest(score);
        localStorage.setItem("kbgr_best", String(score));
      }
      if (!muted) beep(330, 0.5, "sine", 0.2);
    }
  }, [time, lives, running, score, best, muted]);

  // controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key.toLowerCase() === "p") {
        if (running) setPaused((p) => !p);
        return;
      }
      if (!running || paused) return;
      if (e.key === "ArrowLeft") setBasketX((x) => Math.max(0, x - 36));
      if (e.key === "ArrowRight") setBasketX((x) => Math.min(W - basketW, x + 36));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, paused]);

  const onMove = (clientX: number) => {
    const r = areaRef.current?.getBoundingClientRect();
    if (!r) return;
    const scale = r.width / W;
    const x = (clientX - r.left) / scale - basketW / 2;
    setBasketX(Math.max(0, Math.min(W - basketW, x)));
  };

  const now = Date.now();
  const frozen = now < freezeUntil;
  const doubled = now < doubleUntil;
  const shaking = now - shake < 250;
  const gameOver = !running && (time <= 0 || lives <= 0);

  return (
    <section className="container mx-auto px-5 py-12">
      <div className="max-w-5xl mx-auto">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent font-semibold">Mini Game</p>
          <h1 className="mt-2 font-display text-4xl md:text-6xl font-black">
            Tangkap <span className="text-gradient-gold">Makanan Tradisional</span>
          </h1>
          <p className="mt-3 text-muted-foreground text-sm">
            Geser keranjang. Tangkap makanan, hindari bomb, kumpulkan power-up. Tekan <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs">Space</kbd> untuk pause.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Stat label="Skor" value={score} />
            <Stat label="Lv" value={level} />
            <Stat label="Combo" value={combo > 0 ? `×${combo}` : "0"} />
            <Stat label="Waktu" value={`${Math.max(0, time)}s`} />
            <Stat label="Best" value={best} icon={<Trophy className="h-3 w-3" />} />
            <div className="rounded-xl border border-border bg-card px-3 py-2 flex items-center gap-1">
              {Array.from({ length: MAX_LIVES }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-all ${i < lives ? "fill-destructive text-destructive" : "text-muted-foreground/30"}`}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {running && (
              <button
                onClick={() => setPaused((p) => !p)}
                className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card hover-lift"
                aria-label="pause"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
            <button
              onClick={() => setMuted((m) => !m)}
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card hover-lift"
              aria-label="mute"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            {!running ? (
              <button
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-warm px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm hover:scale-105 transition-transform"
              >
                <Play className="h-4 w-4" /> {gameOver || time !== GAME_TIME ? "Main Lagi" : "Mulai"}
              </button>
            ) : (
              <button
                onClick={() => { setRunning(false); reset(); }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold hover-lift"
              >
                <RotateCcw className="h-4 w-4" /> Restart
              </button>
            )}
          </div>
        </div>

        {/* active power-up indicators */}
        {running && (frozen || doubled) && (
          <div className="mt-3 flex gap-2 justify-center animate-fade-in">
            {frozen && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[oklch(0.78_0.13_220)] px-3 py-1 text-xs font-bold text-white shadow-glow">
                <Snowflake className="h-3 w-3" /> FREEZE {Math.ceil((freezeUntil - now) / 1000)}s
              </span>
            )}
            {doubled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground shadow-glow">
                <Flame className="h-3 w-3" /> 2× {Math.ceil((doubleUntil - now) / 1000)}s
              </span>
            )}
          </div>
        )}

        <div
          ref={areaRef}
          className={`mt-6 relative w-full overflow-hidden rounded-3xl border border-border shadow-warm select-none touch-none transition-transform ${shaking ? "animate-[shake_0.25s]" : ""}`}
          style={{
            aspectRatio: `${W}/${H}`,
            background: frozen
              ? "linear-gradient(180deg, oklch(0.85 0.10 220 / 0.6), oklch(0.55 0.13 230 / 0.7))"
              : "linear-gradient(180deg, oklch(0.85 0.08 90 / 0.4), oklch(0.36 0.08 160 / 0.7))",
          }}
          onMouseMove={(e) => running && !paused && onMove(e.clientX)}
          onTouchMove={(e) => running && !paused && onMove(e.touches[0].clientX)}
        >
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
            {[80, 320, 600, 200, 500].map((cx, i) => (
              <circle key={i} cx={cx} cy={40 + i * 25} r="22" fill="oklch(0.98 0.012 95 / 0.18)" />
            ))}

            {items.map((it) => (
              <g key={it.id} transform={`translate(${it.x}, ${it.y})`} className="origin-center">
                {it.type === "semur" && (
                  <>
                    <ellipse cx="20" cy="22" rx="22" ry="14" fill="oklch(0.34 0.07 55)" />
                    <ellipse cx="20" cy="18" rx="20" ry="10" fill="oklch(0.42 0.10 45)" />
                    <circle cx="14" cy="16" r="3" fill="oklch(0.22 0.04 50)" />
                    <circle cx="24" cy="18" r="3" fill="oklch(0.22 0.04 50)" />
                  </>
                )}
                {it.type === "perkedel" && (
                  <>
                    <ellipse cx="20" cy="20" rx="18" ry="13" fill="oklch(0.78 0.14 80)" />
                    <ellipse cx="20" cy="18" rx="14" ry="9" fill="oklch(0.86 0.13 85)" />
                  </>
                )}
                {it.type === "bomb" && (
                  <>
                    <circle cx="20" cy="22" r="14" fill="oklch(0.18 0.03 165)" />
                    <rect x="18" y="4" width="4" height="6" fill="oklch(0.45 0.04 60)" />
                    <circle cx="20" cy="3" r="2.5" fill="oklch(0.62 0.20 25)">
                      <animate attributeName="r" values="2;3.2;2" dur="0.5s" repeatCount="indefinite" />
                    </circle>
                  </>
                )}
                {it.type === "freeze" && (
                  <>
                    <circle cx="20" cy="20" r="16" fill="oklch(0.75 0.13 220)" opacity="0.3">
                      <animate attributeName="r" values="14;18;14" dur="1s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="20" cy="20" r="12" fill="oklch(0.85 0.10 220)" />
                    <text x="20" y="26" textAnchor="middle" fontSize="16" fill="white">❄</text>
                  </>
                )}
                {it.type === "double" && (
                  <>
                    <circle cx="20" cy="20" r="14" fill="oklch(0.65 0.22 25)" />
                    <text x="20" y="26" textAnchor="middle" fontSize="13" fill="white" fontWeight="bold">2×</text>
                  </>
                )}
                {it.type === "heart" && (
                  <>
                    <path d="M20 32 C 4 20, 8 6, 20 14 C 32 6, 36 20, 20 32 Z" fill="oklch(0.65 0.22 25)" />
                  </>
                )}
              </g>
            ))}

            {/* particles */}
            {particles.map((p) => {
              const age = (now - p.born) / 700;
              return <circle key={p.id} cx={p.x} cy={p.y} r={3 - age * 2.5} fill={p.color} opacity={1 - age} />;
            })}

            {/* floating texts */}
            {floats.map((f) => {
              const age = (now - f.born) / 900;
              return (
                <text
                  key={f.id}
                  x={f.x}
                  y={f.y - age * 40}
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="900"
                  fill={f.color}
                  opacity={1 - age}
                >
                  {f.text}
                </text>
              );
            })}

            {/* basket */}
            <g transform={`translate(${basketX}, ${H - 80})`}>
              <path
                d={`M0 10 L${basketW} 10 L${basketW - 14} 60 L14 60 Z`}
                fill="oklch(0.45 0.10 60)"
                stroke="oklch(0.80 0.15 80)"
                strokeWidth="3"
              />
              <rect x="-4" y="4" width={basketW + 8} height="10" rx="4" fill="oklch(0.80 0.15 80)" />
              {/* weave lines */}
              {[20, 40, 60, 80, 100].map((x) => (
                <line key={x} x1={x} y1="12" x2={x - 6} y2="58" stroke="oklch(0.30 0.06 60)" strokeWidth="1.5" opacity="0.5" />
              ))}
            </g>
          </svg>

          {combo >= 5 && running && !paused && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-gold text-primary-foreground text-sm font-black shadow-glow animate-fade-in">
              COMBO ×{combo >= 10 ? 3 : 2}!
            </div>
          )}

          {levelUp && (
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="font-display text-6xl md:text-8xl font-black text-gradient-gold animate-[fade-up_0.4s_ease-out] drop-shadow-2xl">
                {levelUp}
              </div>
            </div>
          )}

          {paused && running && (
            <div className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-sm">
              <div className="text-center">
                <h2 className="font-display text-4xl font-black">Paused</h2>
                <button
                  onClick={() => setPaused(false)}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-warm px-6 py-3 text-sm font-semibold text-primary-foreground shadow-warm"
                >
                  <Play className="h-4 w-4" /> Lanjut
                </button>
              </div>
            </div>
          )}

          {!running && (
            <div className="absolute inset-0 grid place-items-center bg-background/75 backdrop-blur-sm">
              <div className="text-center max-w-md px-6">
                <h2 className="font-display text-3xl md:text-4xl font-black">
                  {gameOver ? (lives <= 0 ? "Game Over!" : "Waktu Habis!") : "Siap bermain?"}
                </h2>
                {gameOver && (
                  <p className="mt-2 text-lg">Skor akhir: <span className="text-gradient-gold font-black">{score}</span>{score === best && score > 0 && " 🏆 Best!"}</p>
                )}
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <Legend color="oklch(0.42 0.10 45)" label="Semur +2" />
                  <Legend color="oklch(0.86 0.13 85)" label="Perkedel +1" />
                  <Legend color="oklch(0.18 0.03 165)" label="Bomb −1 ❤" />
                  <Legend color="oklch(0.85 0.10 220)" icon={<Snowflake className="h-3 w-3" />} label="Freeze 4s" />
                  <Legend color="oklch(0.65 0.22 25)" icon={<Flame className="h-3 w-3" />} label="2× Score 5s" />
                  <Legend color="oklch(0.65 0.22 25)" icon={<Heart className="h-3 w-3" />} label="+1 Nyawa" />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Combo ×5 → multiplier 2× · Combo ×10 → 3×
                </p>
                <div className="mt-5">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Pilih Keranjang</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(BASKETS) as BasketSize[]).map((k) => {
                      const b = BASKETS[k];
                      const active = basketSize === k;
                      return (
                        <button
                          key={k}
                          onClick={() => setBasketSize(k)}
                          className={`rounded-xl border p-2 text-left transition-all ${active ? "border-accent bg-accent/15 shadow-glow" : "border-border bg-card hover:border-accent/60"}`}
                        >
                          <div className="flex items-end gap-1 h-7">
                            <div className="rounded-sm bg-gradient-warm" style={{ width: `${b.w / 6}px`, height: "100%" }} />
                          </div>
                          <div className="mt-1 text-xs font-bold">{b.label}</div>
                          <div className="text-[10px] text-muted-foreground">×{b.mult} skor</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  onClick={start}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-warm px-6 py-3 text-sm font-semibold text-primary-foreground shadow-warm hover:scale-105 transition-transform"
                >
                  <Zap className="h-4 w-4" /> {gameOver ? "Main Lagi" : "Mulai"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
      `}</style>
    </section>
  );
}

function Stat({ label, value, icon }: { label: string; value: string | number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">
        {icon} {label}
      </div>
      <div className="font-display text-lg font-bold text-gradient-gold leading-none mt-0.5">{value}</div>
    </div>
  );
}

function Legend({ color, label, icon }: { color: string; label: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 justify-start">
      <span className="grid h-4 w-4 place-items-center rounded-full text-white" style={{ background: color }}>
        {icon}
      </span>
      <span>{label}</span>
    </div>
  );
}
