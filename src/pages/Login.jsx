import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, signup } from "../lib/auth";
import ThemeToggle from "../components/ThemeToggle";
import Backdrop from "../components/Backdrop";
import GlowStone from "../components/GlowStone";
import RuneField from "../components/RuneField";

const inputCls =
  "w-full border border-edge bg-abyss px-4 py-3 text-sm text-white placeholder:text-mute outline-none transition-colors focus:border-fog focus:bg-panel";

const LORE = [
  "Four portals wait beyond the veil.",
  "The Orb sees what you cannot yet.",
  "Quests are not tests — they are doors.",
  "Legends walk beside those who walk first.",
];

const FLOATERS = [
  { label: "QUEST UNSEALED", x: "8%", y: "22%", d: "0s" },
  { label: "+120 XP", x: "70%", y: "14%", d: "1.2s" },
  { label: "ORB ONLINE", x: "12%", y: "68%", d: "2.1s" },
  { label: "PORTAL: MTH", x: "62%", y: "58%", d: "0.7s" },
  { label: "STREAK ×3", x: "78%", y: "80%", d: "1.7s" },
];

// spinning dashed compass — SVG so border-radius ban doesn't matter
function Compass() {
  return (
    <svg viewBox="0 0 100 100" className="animate-spin-slow h-24 w-24 text-edge-bright">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 4" />
      <path d="M50 8 L54 50 L50 92 L46 50 Z" fill="none" stroke="var(--accent)" strokeWidth="1" />
      <circle cx="50" cy="50" r="3" fill="var(--accent)" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", grade: "10", password: "" });
  const [error, setError] = useState("");
  const [loreIdx, setLoreIdx] = useState(0);
  const [glow, setGlow] = useState({ x: 50, y: 40 });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setGlow({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const res = mode === "login" ? login(form.email, form.password) : signup(form);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate("/home");
  };

  return (
    <div
      onMouseMove={onMove}
      className="relative flex min-h-screen bg-abyss"
      style={{ "--mx": `${glow.x}%`, "--my": `${glow.y}%` }}
    >
      <Backdrop />

      {/* cursor-tracking glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] transition-[background] duration-200"
        style={{
          background: `radial-gradient(600px circle at var(--mx) var(--my), var(--accent-dim), transparent 60%)`,
        }}
      />

      {/* mobile theme toggle */}
      <div className="absolute right-4 top-4 z-10 lg:hidden">
        <ThemeToggle />
      </div>

      {/* ---------- form side ---------- */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <RuneField />
        <div className="relative w-full max-w-sm">
          {/* corner registration marks */}
          <div className="pointer-events-none absolute -left-3 -top-3 hidden h-6 w-6 border-l border-t border-edge-bright sm:block" />
          <div className="pointer-events-none absolute -right-3 -top-3 hidden h-6 w-6 border-r border-t border-edge-bright sm:block" />

          <div className="mb-10 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center border border-edge bg-panel">
              <span className="text-xl font-bold text-white">S</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">School</h1>
            <p className="mt-2 text-sm text-mute">A realm of quests awaits, scholar.</p>
          </div>

          <div className="relative border border-edge bg-panel">
            {/* tabs */}
            <div className="grid grid-cols-2 border-b border-edge">
              {(["login", "signup"]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                  className={`py-3 text-xs font-semibold uppercase tracking-widest transition-colors ${
                    mode === m
                      ? "bg-accent text-black"
                      : "text-mute hover:bg-panel-2 hover:text-white"
                  }`}
                >
                  {m === "login" ? "Enter" : "Register"}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-4 p-6">
              {mode === "signup" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-mute">
                      Name
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={set("name")}
                      className={inputCls}
                      placeholder="Full name"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-mute">
                      Grade
                    </label>
                    <select value={form.grade} onChange={set("grade")} className={inputCls}>
                      {["9", "10", "11", "12"].map((g) => (
                        <option key={g} value={g} className="bg-panel">
                          Grade {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-mute">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={set("email")}
                  className={inputCls}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-widest text-mute">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={form.password}
                  onChange={set("password")}
                  className={inputCls}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="border border-white/20 bg-white/5 px-3 py-2 text-sm text-white">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-accent py-3 text-sm font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
              >
                {mode === "login" ? "Enter Realm" : "Create Account"}
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-[11px] text-mute">
            Prototype — accounts are stored locally in your browser.
          </p>
        </div>
      </div>

      {/* ---------- lore side ---------- */}
      <div className="relative hidden w-[44%] flex-col overflow-hidden border-l border-edge bg-panel/40 lg:flex">
        <RuneField />
        <GlowStone className="stone-breathe absolute -top-20 -left-20 h-72 w-72 opacity-40" />
        <GlowStone
          className="stone-breathe absolute -right-12 bottom-32 h-52 w-52 opacity-30"
          style={{ animationDelay: "2.5s" }}
        />

        {/* vertical rails */}
        <div className="pointer-events-none absolute left-5 top-1/2 hidden -translate-y-1/2 -rotate-90 xl:block">
          <p className="whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.5em] text-mute">
            Est. Sector 07 — Grade 10
          </p>
        </div>
        <div className="pointer-events-none absolute bottom-24 right-5 hidden -rotate-90 xl:block">
          <p className="whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.5em] text-mute">
            Chronicle: The Awakening
          </p>
        </div>

        {/* floating chips */}
        {FLOATERS.map((f) => (
          <span
            key={f.label}
            className="animate-float pointer-events-none absolute border border-edge bg-abyss/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-mute"
            style={{ left: f.x, top: f.y, animationDelay: f.d }}
          >
            {f.label}
          </span>
        ))}

        {/* giant watermark glyph */}
        <span
          aria-hidden
          className="text-outline pointer-events-none absolute -bottom-24 -right-16 select-none text-[15rem] font-extrabold leading-none"
        >
          ✦
        </span>

        <div className="relative z-10 flex items-center justify-between p-10 pb-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-mute">
              Chronicle 001
            </p>
            <ThemeToggle />
          </div>
          <Compass />
        </div>

        <div className="relative z-10 flex flex-1 flex-col justify-center px-12">
          <h2 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-white xl:text-6xl">
            Where lessons
            <br />
            become <span className="text-accent">legends</span>.
          </h2>

          <button
            onClick={() => setLoreIdx((i) => (i + 1) % LORE.length)}
            className="group mt-10 max-w-sm border border-edge bg-abyss/80 p-5 text-left transition-colors hover:border-accent"
            title="Click for another saying"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-mute">
              Whisper of the Orb
            </p>
            <p className="mt-2 min-h-10 text-sm leading-relaxed text-fog">
              “{LORE[loreIdx]}”
            </p>
            <p className="mt-3 text-[9px] uppercase tracking-widest text-mute opacity-0 transition-opacity group-hover:opacity-100">
              click to hear another →
            </p>
          </button>
        </div>

        <div className="relative z-10 p-10 pt-0">
          <div className="flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-mute">
            <span>4 Portals</span>
            <span className="text-accent">◆</span>
            <span>∞ Quests</span>
            <span className="text-accent">◆</span>
            <span>1 Orb</span>
          </div>
        </div>
      </div>
    </div>
  );
}
