import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../lib/auth";
import { xpForLevel } from "../lib/game";
import ThemeToggle from "../components/ThemeToggle";
import GlowStone from "../components/GlowStone";
import Backdrop from "../components/Backdrop";
import RuneField from "../components/RuneField";
import Divider from "../components/Divider";
import QuestModal from "../components/QuestModal";

const PORTALS = [
  { name: "Mathematics", code: "MTH", glyph: "∆", desc: "Numbers & logic" },
  { name: "Science", code: "SCI", glyph: "◉", desc: "Forces & matter" },
  { name: "History", code: "HIS", glyph: "☾", desc: "Echoes of ages" },
  { name: "Literature", code: "LIT", glyph: "❧", desc: "Stories & verse" },
];

const TEASER_QUESTS = [
  { id: "Q-001", title: "First Steps: Variables", portal: "Mathematics", status: "SEALED" },
  { id: "Q-002", title: "Forces in Motion", portal: "Science", status: "SEALED" },
  { id: "Q-003", title: "The First Dynasty", portal: "History", status: "SEALED" },
  { id: "Q-004", title: "Ink & Verse", portal: "Literature", status: "SEALED" },
];

const btnCls =
  "pressable border border-edge bg-panel px-4 py-2 text-xs font-semibold uppercase tracking-widest text-fog transition-colors hover:border-edge-bright hover:text-white";

// ---- journey path geometry ----
// quadratic bezier P0(50,64) C(440,6) P1(850,64); nodes sampled along it
const P0 = { x: 50, y: 64 };
const PC = { x: 440, y: 6 };
const P1 = { x: 850, y: 64 };
const bez = (t) => ({
  x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * PC.x + t * t * P1.x,
  y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * PC.y + t * t * P1.y,
});

const JOURNEY = [
  { t: 0.0, label: "YOU", sub: "Level 1", kind: "start" },
  { t: 0.16, label: "FIRST TRIAL", sub: "+50 XP", kind: "trial", glyph: "✦" },
  { t: 0.34, label: "MTH", sub: "Portal", kind: "portal", portal: PORTALS[0] },
  { t: 0.5, label: "SCI", sub: "Portal", kind: "portal", portal: PORTALS[1] },
  { t: 0.66, label: "HIS", sub: "Portal", kind: "portal", portal: PORTALS[2] },
  { t: 0.82, label: "LIT", sub: "Portal", kind: "portal", portal: PORTALS[3] },
  { t: 1.0, label: "HEROES", sub: "Sealed", kind: "court", glyph: "♛" },
];
const pathD = `M ${P0.x} ${P0.y} Q ${PC.x} ${PC.y} ${P1.x} ${P1.y}`;
// padded viewBox so edge labels never clip
const VB = "-40 -14 980 172";

export default function Home() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [activePortal, setActivePortal] = useState(null);
  const [questOpen, setQuestOpen] = useState(false);
  const [, setRefresh] = useState(0);
  const user = getCurrentUser();
  if (!user) {
    navigate("/login");
    return null;
  }

  const xpPct = Math.min(100, (user.xp / xpForLevel(user.level)) * 100);

  // cheap parallax: write CSS vars directly, CSS transition smooths it
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const el = rootRef.current;
    if (!el) return;
    el.style.setProperty("--px", `${((e.clientX - r.left) / r.width - 0.5) * 70}`);
    el.style.setProperty("--py", `${((e.clientY - r.top) / r.height - 0.5) * 70}`);
  };

  const nodeClick = (n) => {
    if (n.kind === "trial") setQuestOpen(true);
    else if (n.kind === "portal") setActivePortal(n.portal);
    else if (n.kind === "court") setActivePortal({ code: "CRT", name: "Heroes' Court", glyph: "♛", desc: "Legends & mentors", sealed: true });
  };

  return (
    <div
      ref={rootRef}
      onMouseMove={onMove}
      className="relative min-h-screen overflow-hidden bg-abyss"
    >
      {/* ambient layers */}
      <Backdrop />
      <RuneField />
      <div className="parallax absolute -left-20 top-24" style={{ "--depth": "1.2" }}>
        <GlowStone className="stone-breathe h-64 w-64 opacity-50" />
      </div>
      <div className="parallax absolute -right-16 top-1/3" style={{ "--depth": "0.6" }}>
        <GlowStone className="stone-breathe h-56 w-56 opacity-40" style={{ animationDelay: "2s" }} />
      </div>
      <div className="parallax absolute bottom-40 left-1/4" style={{ "--depth": "0.8" }}>
        <GlowStone className="stone-breathe h-40 w-40 opacity-30" style={{ animationDelay: "4s" }} />
      </div>
      <div className="parallax absolute right-[12%] bottom-10" style={{ "--depth": "1.5" }}>
        <GlowStone className="stone-breathe h-28 w-28 opacity-35" style={{ animationDelay: "1s" }} />
      </div>

      {/* watermark glyph */}
      <span
        aria-hidden
        className="text-outline pointer-events-none absolute -right-10 top-16 select-none text-[16rem] font-extrabold leading-none"
      >
        S
      </span>

      {/* board frame */}
      <div className="pointer-events-none absolute inset-3 z-10 border border-edge/60" />
      <div className="pointer-events-none absolute inset-5 border border-edge/30" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8">
        {/* top bar */}
        <header className="mb-10 flex items-center justify-between border-b border-edge pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center border border-edge bg-panel">
              <span className="text-sm font-extrabold text-white">S</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              School
            </span>
            <span className="ml-2 hidden border border-edge px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-mute sm:inline-block">
              Sector 07
            </span>
          </div>
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => navigate("/dashboard")} className={btnCls}>
              Profile
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className={btnCls}
            >
              Sign Out
            </button>
          </nav>
        </header>

        {/* HUD vitals */}
        <div className="animate-fade-up mb-10 flex flex-wrap items-center gap-x-8 gap-y-3 border border-edge bg-panel/70 px-5 py-3">
          <span className="border border-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-accent">
            LV {user.level}
          </span>
          <div className="flex min-w-40 flex-1 items-center gap-3">
            <span className="text-[9px] font-bold uppercase tracking-widest text-mute">XP</span>
            <div className="xp-shimmer h-1.5 flex-1 border border-edge bg-abyss">
              <div className="accent-gradient h-full" style={{ width: `${xpPct}%` }} />
            </div>
            <span className="text-[10px] font-bold text-fog">{user.xp}</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-mute">
            Grade {user.grade}
          </span>
          <span className="hidden text-[10px] font-bold uppercase tracking-widest text-mute md:inline">
            {user.name}
          </span>
        </div>

        {/* greeting */}
        <div className="animate-fade-up mb-14" style={{ animationDelay: "80ms" }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-mute">
            Realm Status: Active
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            {user.name.split(" ")[0]}
          </h1>
          <p className="mt-3 text-sm text-mute">
            The realm stirs. Choose thy path, scholar.
          </p>
          <Divider className="mt-8 max-w-md" />
        </div>

        {/* 01 — portals */}
        <section>
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">01</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Subject Portals
            </p>
          </div>
          <div className="grid max-w-4xl grid-cols-2 gap-px border border-edge bg-edge sm:grid-cols-4">
            {PORTALS.map((p) => (
              <button
                key={p.name}
                onClick={() => setActivePortal(p)}
                className="portal-cell pressable group relative flex h-48 flex-col justify-between bg-abyss p-5 text-left transition-colors duration-300 hover:bg-accent-tint"
              >
                {/* corner ticks */}
                <span className="tick absolute left-0 top-0 h-2 w-2 border-l border-t border-edge-bright" />
                <span className="tick absolute right-0 top-0 h-2 w-2 border-r border-t border-edge-bright" />
                <span className="tick absolute bottom-0 left-0 h-2 w-2 border-b border-l border-edge-bright" />
                <span className="tick absolute bottom-0 right-0 h-2 w-2 border-b border-r border-edge-bright" />

                <span className="flex items-start justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-mute">
                    {p.code}
                  </span>
                  <span className="text-2xl text-mute transition-all duration-300 group-hover:scale-125 group-hover:text-accent">
                    {p.glyph}
                  </span>
                </span>
                <div>
                  <p className="text-base font-bold text-white">{p.name}</p>
                  <p className="mt-1 text-xs text-mute">{p.desc}</p>
                </div>
                <span className="self-start border border-edge px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-mute transition-colors group-hover:border-accent group-hover:text-accent">
                  Enter
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 02 — journey path */}
        <section className="animate-fade-up mt-16" style={{ animationDelay: "160ms" }}>
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">02</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              The Journey Path
            </p>
          </div>
          <div className="stacked max-w-4xl overflow-hidden border border-edge bg-panel/60 px-4 py-8 sm:px-8">
            <svg viewBox={VB} className="h-auto w-full">
              {/* path */}
              <path d={pathD} fill="none" stroke="#2e2e2e" strokeWidth="1.5" strokeDasharray="5 7" />
              {JOURNEY.map((n) => {
                const { x, y } = bez(n.t);
                const active = n.kind !== "court";
                const isTrial = n.kind === "trial";
                return (
                  <g
                    key={n.label}
                    className={active ? "cursor-pointer" : "cursor-not-allowed opacity-70"}
                    onClick={() => nodeClick(n)}
                  >
                    {/* hit area */}
                    <circle cx={x} cy={y} r="22" fill="transparent" />
                    {/* node */}
                    <rect
                      x={x - 11}
                      y={y - 11}
                      width="22"
                      height="22"
                      fill={isTrial ? "var(--accent)" : "#0a0a0a"}
                      stroke={isTrial ? "var(--accent)" : "#4a4a4a"}
                      strokeWidth="1.5"
                      className="transition-all duration-300"
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={isTrial ? "#0a0a0a" : "#e6e1f5"}
                    >
                      {n.glyph ?? n.label.charAt(0)}
                    </text>
                    {/* labels */}
                    <text
                      x={x}
                      y={y + 30}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      letterSpacing="1.5"
                      fill={isTrial ? "var(--accent)" : "#8a8a8a"}
                    >
                      {n.label}
                    </text>
                    <text
                      x={x}
                      y={y + 42}
                      textAnchor="middle"
                      fontSize="8"
                      letterSpacing="1"
                      fill="#5a5a5a"
                    >
                      {n.sub}
                    </text>
                    {isTrial && (
                      <circle cx={x} cy={y} r="16" fill="none" stroke="var(--accent)" strokeWidth="0.8" className="animate-pulse" opacity="0.6" />
                    )}
                  </g>
                );
              })}
            </svg>
            <p className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-mute">
              Follow the path — the First Trial is ready now
            </p>
          </div>
        </section>

        {/* 03 — quest teaser */}
        <section className="animate-fade-up mt-16 max-w-4xl" style={{ animationDelay: "240ms" }}>
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">03</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Incident Log — Upcoming Quests
            </p>
          </div>
          <div className="stacked border border-edge bg-panel">
            {TEASER_QUESTS.map((q, i) => (
              <div
                key={q.id}
                className={`flex items-center justify-between px-5 py-4 ${
                  i > 0 ? "border-t border-edge" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-mute">{q.id}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{q.title}</p>
                    <p className="text-[11px] text-mute">via {q.portal} portal</p>
                  </div>
                </div>
                <span className="border border-edge px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-mute">
                  {q.status}
                </span>
              </div>
            ))}
            <div className="border-t border-edge px-5 py-3">
              <p className="text-[11px] text-mute">
                The Orb has foreseen these trials. They shall unseal when thou
                art ready.
              </p>
            </div>
          </div>
        </section>

        {/* 04 — heroes */}
        <section className="animate-fade-up mt-16 max-w-4xl" style={{ animationDelay: "320ms" }}>
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">04</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Sealed Sector
            </p>
          </div>
          <div className="stacked border border-dashed border-edge bg-panel/60 p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-white">
              Heroes' Court
            </h2>
            <p className="mt-2 max-w-md text-sm text-mute">
              Connect with legends and mentors of paths yet unchosen. This
              sector is sealed — revelation coming soon.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                disabled
                className="cursor-not-allowed border border-edge bg-abyss px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-mute"
              >
                Heroes' Court
              </button>
              <button
                disabled
                className="cursor-not-allowed border border-edge bg-abyss px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-mute"
              >
                Mentor Match
              </button>
            </div>
          </div>
        </section>

        {/* side coordinate readout */}
        <div className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 rotate-90 lg:block">
          <p className="text-[9px] font-bold uppercase tracking-[0.5em] text-mute">
            N 12°58′ · E 77°36′ · GRID LOCKED
          </p>
        </div>

        <footer className="mt-20 border-t border-edge pt-6 text-center text-[11px] text-mute">
          School prototype · quests & realms coming soon
        </footer>
      </div>

      {/* portal modal */}
      {activePortal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setActivePortal(null)}
        >
          <div
            className="relative w-full max-w-md border border-edge bg-panel p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="tick absolute left-0 top-0 h-3 w-3 border-l border-t border-accent" />
            <span className="tick absolute right-0 top-0 h-3 w-3 border-r border-t border-accent" />
            <span className="tick absolute bottom-0 left-0 h-3 w-3 border-b border-l border-accent" />
            <span className="tick absolute bottom-0 right-0 h-3 w-3 border-b border-r border-accent" />

            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-mute">
              Portal // {activePortal.code}
            </p>
            <p className="mt-4 text-6xl text-accent">{activePortal.glyph}</p>
            <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              {activePortal.name}
            </h3>
            <p className="mt-2 text-sm text-mute">{activePortal.desc}</p>
            <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-mute">
              {activePortal.sealed
                ? "This sector is sealed. Legends await those who prove themselves worthy."
                : "The portal hums with sealed trials. The First Trial is ready — or consult the Orb for lore."}
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <button
                onClick={() => setActivePortal(null)}
                className="border border-edge px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-fog transition-colors hover:border-edge-bright hover:text-white"
              >
                Step Back
              </button>
              {!activePortal.sealed && (
                <button
                  onClick={() => {
                    setActivePortal(null);
                    setQuestOpen(true);
                  }}
                  className="accent-gradient pressable px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
                >
                  To Thy Trial
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {questOpen && (
        <QuestModal
          user={user}
          onClose={() => setQuestOpen(false)}
          onComplete={() => setRefresh((r) => r + 1)}
        />
      )}
    </div>
  );
}
