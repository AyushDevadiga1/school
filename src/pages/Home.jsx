import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../lib/auth";
import ThemeToggle from "../components/ThemeToggle";
import GlowStone from "../components/GlowStone";
import Backdrop from "../components/Backdrop";
import RuneField from "../components/RuneField";
import Divider from "../components/Divider";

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
  "border border-edge bg-panel px-4 py-2 text-xs font-semibold uppercase tracking-widest text-fog transition-colors hover:border-edge-bright hover:text-white";

export default function Home() {
  const navigate = useNavigate();
  const [activePortal, setActivePortal] = useState(null);
  const user = getCurrentUser();
  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-abyss">
      {/* ambient layers */}
      <Backdrop />
      <RuneField />
      <GlowStone className="stone-breathe absolute -left-20 top-24 h-64 w-64 opacity-50" />
      <GlowStone
        className="stone-breathe absolute -right-16 top-1/3 h-56 w-56 opacity-40"
        style={{ animationDelay: "2s" }}
      />
      <GlowStone
        className="stone-breathe absolute bottom-40 left-1/4 h-40 w-40 opacity-30"
        style={{ animationDelay: "4s" }}
      />
      <GlowStone
        className="stone-breathe absolute right-[12%] bottom-10 h-28 w-28 opacity-35"
        style={{ animationDelay: "1s" }}
      />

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
        <header className="mb-16 flex items-center justify-between border-b border-edge pb-5">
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

        {/* greeting */}
        <div className="relative mb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-mute">
            Realm Status: Active
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {user.name.split(" ")[0]}
          </h1>
          <p className="mt-3 text-sm text-mute">
            Level {user.level} · Grade {user.grade} · {user.xp} XP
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
                className="portal-cell pressable group relative flex h-44 flex-col justify-between bg-abyss p-5 text-left transition-colors hover:bg-panel"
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
                  <span className="text-xl text-mute transition-colors duration-300 group-hover:text-accent">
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

        {/* 02 — quest teaser */}
        <section className="mt-16 max-w-4xl">
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">02</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Incident Log — Upcoming Quests
            </p>
          </div>
          <div className="border border-edge bg-panel/60">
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
                The Orb has foreseen these trials. They shall unseal when you
                are ready.
              </p>
            </div>
          </div>
        </section>

        {/* 03 — heroes */}
        <section className="mt-16 max-w-4xl">
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-[10px] font-bold text-accent">03</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Sealed Sector
            </p>
          </div>
          <div className="border border-dashed border-edge bg-panel/50 p-8">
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
                The portal hums with sealed trials. The Orb foresees thy first
                quest in the Daily Trial — or consult it for lore.
              </p>
              <div className="mt-6 flex justify-center gap-2">
                <button
                  onClick={() => setActivePortal(null)}
                  className="border border-edge px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-fog transition-colors hover:border-edge-bright hover:text-white"
                >
                  Step Back
                </button>
                <button
                  onClick={() => {
                    setActivePortal(null);
                    navigate("/dashboard");
                  }}
                  className="accent-gradient pressable px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
                >
                  To Thy Trial
                </button>
              </div>
            </div>
          </div>
        )}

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

    </div>
  );
}
