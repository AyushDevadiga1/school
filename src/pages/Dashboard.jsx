import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../lib/auth";
import { xpForLevel } from "../lib/game";
import ThemeToggle from "../components/ThemeToggle";
import Backdrop from "../components/Backdrop";
import GlowStone from "../components/GlowStone";
import RuneField from "../components/RuneField";
import Divider from "../components/Divider";
import QuestModal from "../components/QuestModal";

const levelProgress = (xp, level) => Math.min(100, (xp / xpForLevel(level)) * 100);

const SUBJECTS = [
  { key: "mathematics", name: "Mathematics", short: "MTH", glyph: "∆" },
  { key: "science", name: "Science", short: "SCI", glyph: "◉" },
  { key: "history", name: "History", short: "HIS", glyph: "☾" },
  { key: "literature", name: "Literature", short: "LIT", glyph: "❧" },
];

const BADGES = [
  { name: "First Quest", desc: "Clear your first trial" },
  { name: "Portal Walker", desc: "Enter all four portals" },
  { name: "Lore Keeper", desc: "Finish a history questline" },
  { name: "Hero Bound", desc: "Unlock the Heroes' Court" },
];

const FLOATERS = [
  { label: "+50 XP", x: "4%", y: "30%", d: "0s" },
  { label: "QUEST READY", x: "90%", y: "20%", d: "1.4s" },
  { label: "LV 1", x: "92%", y: "72%", d: "2.2s" },
  { label: "ORB ONLINE", x: "5%", y: "80%", d: "0.8s" },
];

const btnCls =
  "pressable border border-edge bg-panel px-4 py-2 text-xs font-semibold uppercase tracking-widest text-fog transition-colors hover:border-edge-bright hover:text-white";

const reveal = (i) => ({ animationDelay: `${i * 90}ms` });

const Stat = ({ label, value, hint, onClick }) => (
  <div
    onClick={onClick}
    className={`stat-card border border-edge bg-panel p-4 ${
      onClick ? "pressable cursor-pointer" : ""
    }`}
  >
    <p className="text-[10px] font-bold uppercase tracking-widest text-mute">{label}</p>
    <p className="mt-2 text-2xl font-extrabold text-white">{value}</p>
    {hint && <p className="mt-1 text-[11px] text-mute">{hint}</p>}
  </div>
);

// ---- skill radar (SVG constellation) ----
function SkillRadar({ skills }) {
  const cx = 100, cy = 100, R = 58, L = 86;
  const n = SUBJECTS.length;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const lvl = (i) => Math.min((skills?.[SUBJECTS[i].key] ?? 0) / 5, 1);
  const ring = (f) =>
    SUBJECTS.map((_, i) => `${cx + Math.cos(ang(i)) * R * f},${cy + Math.sin(ang(i)) * R * f}`).join(" ");
  const data = SUBJECTS.map(
    (_, i) => `${cx + Math.cos(ang(i)) * R * lvl(i)},${cy + Math.sin(ang(i)) * R * lvl(i)}`
  ).join(" ");

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={ring(f)} fill="none" stroke="#2e2e2e" strokeWidth="0.7" />
      ))}
      {SUBJECTS.map((_, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(ang(i)) * R}
          y2={cy + Math.sin(ang(i)) * R}
          stroke="#2e2e2e"
          strokeWidth="0.7"
        />
      ))}
      <polygon
        points={data}
        fill="var(--accent-dim)"
        stroke="var(--accent)"
        strokeWidth="1.5"
      />
      {SUBJECTS.map((s, i) => {
        const x = cx + Math.cos(ang(i)) * R * lvl(i);
        const y = cy + Math.sin(ang(i)) * R * lvl(i);
        const lx = cx + Math.cos(ang(i)) * L;
        const ly = cy + Math.sin(ang(i)) * L;
        return (
          <g key={s.key} className="cursor-pointer">
            <title>{`${s.name} — Level ${skills?.[s.key] ?? 0}`}</title>
            <circle cx={x} cy={y} r="4" fill="var(--accent)" className="radar-dot" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#8a8a8a"
              fontSize="8"
              fontWeight="700"
              letterSpacing="1"
            >
              {s.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [questOpen, setQuestOpen] = useState(false);
  const [, setRefresh] = useState(0);
  const rootRef = useRef(null);
  const mouse = useRef({ x: 0.5, y: 0.4 });
  const smooth = useRef({ x: 0.5, y: 0.4 });
  const raf = useRef(null);
  const user = getCurrentUser();
  if (!user) {
    navigate("/login");
    return null;
  }

  const skillEntries = SUBJECTS.map((s) => ({
    ...s,
    lvl: user.skills?.[s.key] ?? 0,
  }));
  const attunePct = Math.min(
    100,
    Math.round(
      (skillEntries.reduce((a, s) => a + s.lvl, 0) / (SUBJECTS.length * 10)) * 100
    )
  );

  // eased spotlight: rAF lerp writes CSS vars directly — no re-renders
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouse.current = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    };
    if (!raf.current) {
      const tick = () => {
        smooth.current.x += (mouse.current.x - smooth.current.x) * 0.07;
        smooth.current.y += (mouse.current.y - smooth.current.y) * 0.07;
        rootRef.current?.style.setProperty("--mx", `${smooth.current.x * 100}%`);
        rootRef.current?.style.setProperty("--my", `${smooth.current.y * 100}%`);
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    }
  };

  return (
    <div
      ref={rootRef}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mouse.current = { x: 0.5, y: 0.4 };
      }}
      className="relative min-h-screen overflow-hidden bg-abyss"
      style={{ "--mx": "50%", "--my": "40%" }}
    >
      <Backdrop />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] transition-[background] duration-200"
        style={{
          background: `radial-gradient(600px circle at var(--mx) var(--my), var(--accent-dim), transparent 60%)`,
        }}
      />
      <RuneField />
      <GlowStone className="stone-breathe absolute -right-24 top-32 h-64 w-64 opacity-30" />
      <GlowStone
        className="stone-breathe absolute -left-20 bottom-16 h-52 w-52 opacity-25"
        style={{ animationDelay: "3s" }}
      />
      <GlowStone
        className="stone-breathe absolute right-[8%] bottom-40 h-32 w-32 opacity-20"
        style={{ animationDelay: "5s" }}
      />

      {/* floating hud chips */}
      {FLOATERS.map((f) => (
        <span
          key={f.label}
          className="animate-float pointer-events-none absolute hidden border border-edge bg-abyss/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-mute lg:block"
          style={{ left: f.x, top: f.y, animationDelay: f.d }}
        >
          {f.label}
        </span>
      ))}

      {/* watermark initial */}
      <span
        aria-hidden
        className="text-outline pointer-events-none absolute -left-8 bottom-0 select-none text-[18rem] font-extrabold leading-none"
      >
        {(user.name || "?").charAt(0).toUpperCase()}
      </span>

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8">
        {/* header */}
        <header className="animate-fade-up mb-10 flex items-center justify-between border-b border-edge pb-5">
          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-3"
          >
            <div className="flex h-8 w-8 items-center justify-center border border-edge bg-panel">
              <span className="text-sm font-extrabold text-white">S</span>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              School
            </span>
          </button>
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => navigate("/home")} className={btnCls}>
              ← Realm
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

        {/* intro */}
        <div className="animate-fade-up mb-8" style={reveal(1)}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-mute">
            Scholar File // Sector 07
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
            Your progress, decoded.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-mute">
            This dashboard is your character sheet. It tracks your level and XP
            earned from quests, your attunement to each subject, and — later —
            your quest history and streaks. Everything here updates as you
            conquer portals in the Realm.
          </p>
          <Divider className="mt-6 max-w-md" />
        </div>

        {/* quick stats */}
        <div
          className="animate-fade-up mb-6 grid grid-cols-2 gap-px border border-edge bg-edge sm:grid-cols-4"
          style={reveal(2)}
        >
          <Stat label="Level" value={user.level} hint="Current attunement" />
          <Stat label="XP" value={user.xp} hint={`${xpForLevel(user.level) - user.xp} to next`} />
          <Stat
            label="Quests"
            value={0}
            hint="Tap to attempt the trial"
            onClick={() => setQuestOpen(true)}
          />
          <Stat label="Streak" value="—" hint="Day streak" />
        </div>

        {/* bento: identity + trial */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* identity */}
          <section
            className="animate-fade-up border border-edge bg-panel lg:col-span-3"
            style={reveal(3)}
          >
            <div className="flex items-center gap-3 border-b border-edge px-6 py-3">
              <span className="text-[10px] font-bold text-accent">01</span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
                Identity & Progression
              </p>
            </div>

            <div className="flex flex-col gap-8 p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex shrink-0 flex-col items-center gap-3">
                <div className="relative">
                  <svg viewBox="0 0 100 100" className="animate-spin-slow absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] text-edge-bright">
                    <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 7" />
                  </svg>
                  <div className="flex h-24 w-24 items-center justify-center border border-edge-bright bg-abyss">
                    <span className="text-4xl font-extrabold text-white">
                      {(user.name || "?").charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <span className="border border-accent px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-accent">
                  LV {user.level}
                </span>
              </div>

              <div className="flex-1">
                <h2 className="text-2xl font-extrabold tracking-tight text-white">
                  {user.name}
                </h2>
                <p className="mt-1 text-sm text-mute">
                  {user.email} · Grade {user.grade}
                </p>

                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-widest text-fog">
                      Experience
                    </span>
                    <span className="text-mute">
                      {user.xp} / {xpForLevel(user.level)} XP
                    </span>
                  </div>
                  <div className="xp-shimmer h-2 w-full border border-edge bg-abyss">
                    <div
                      className="accent-gradient h-full transition-all duration-700"
                      style={{ width: `${levelProgress(user.xp, user.level)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-mute">
                    Earn XP by clearing quests inside subject portals. Each level
                    raises the difficulty of quests and unlocks new realms.
                  </p>
                </div>
              </div>

              {/* attunement ring */}
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="relative">
                  <svg viewBox="0 0 100 100" className="animate-spin-slow absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] text-edge">
                    <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1 5" />
                  </svg>
                  <div
                    className="relative flex h-28 w-28 items-center justify-center"
                    style={{
                      background: `conic-gradient(var(--accent) ${attunePct * 3.6}deg, var(--accent-lo) 0deg)`,
                    }}
                  >
                    <div className="absolute inset-1.5 flex flex-col items-center justify-center bg-panel">
                      <span className="accent-gradient-text text-xl font-extrabold">
                        {attunePct}%
                      </span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-mute">
                        Attuned
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-[9px] uppercase tracking-widest text-mute">
                  Overall resonance
                </p>
              </div>
            </div>
          </section>

          {/* daily trial */}
          <section
            className="animate-fade-up relative overflow-hidden border border-accent-soft bg-accent-tint lg:col-span-2"
            style={reveal(4)}
          >
            <GlowStone className="absolute -right-10 -top-10 h-40 w-40 opacity-25" />
            <div className="relative flex h-full flex-col justify-between gap-6 p-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-accent">
                  Daily Trial // Active
                </p>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white">
                  Trial of the First Spark
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mute">
                  A short quest calibrated to Grade 10. Clear it to earn XP and
                  attune thy subjects.
                </p>
              </div>
              <button
                onClick={() => setQuestOpen(true)}
                className="accent-gradient pressable w-full py-3 text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
              >
                Enter Trial
              </button>
            </div>
          </section>
        </div>

        {/* skill constellation */}
        <section
          className="animate-fade-up mt-6 border border-edge bg-panel"
          style={reveal(5)}
        >
          <div className="flex items-center gap-3 border-b border-edge px-6 py-3">
            <span className="text-[10px] font-bold text-accent">02</span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
              Skill Constellation
            </p>
          </div>
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-5">
            <div className="h-64 lg:col-span-2 lg:h-auto">
              <SkillRadar skills={user.skills} />
            </div>
            <div className="lg:col-span-3">
              <p className="mb-4 text-sm text-mute">
                Per-subject mastery, built from quest performance. The
                constellation deforms as thy skills grow — hover a node for
                its level.
              </p>
              <div className="grid grid-cols-2 gap-px border border-edge bg-edge sm:grid-cols-4">
                {skillEntries.map((s, i) => (
                  <div
                    key={s.key}
                    className={`group pressable bg-panel p-4 text-center transition-all duration-300 hover:bg-panel-2 ${
                      s.lvl > 0 ? "" : "opacity-60"
                    }`}
                    style={{ transitionDelay: `${i * 40}ms` }}
                  >
                    <p className="float-on-hover text-lg text-mute transition-colors group-hover:text-accent">
                      {s.glyph}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-widest text-mute">
                      {s.name}
                    </p>
                    <p
                      className={`mt-1 text-xl font-extrabold ${
                        s.lvl > 0 ? "text-accent" : "text-edge-bright"
                      }`}
                    >
                      {s.lvl > 0 ? `Lv ${s.lvl}` : "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* sigils + transmission */}
        <div
          className="animate-fade-up mt-6 grid gap-6 sm:grid-cols-2"
          style={reveal(6)}
        >
          <section className="border border-edge bg-panel">
            <div className="flex items-center gap-3 border-b border-edge px-6 py-3">
              <span className="text-[10px] font-bold text-accent">03</span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
                Sigils Unlocked
              </p>
            </div>
            <div className="grid grid-cols-2 gap-px bg-edge">
              {BADGES.map((b) => (
                <div
                  key={b.name}
                  className="group pressable bg-panel p-4 transition-colors hover:bg-panel-2"
                >
                  <div className="flex h-9 w-9 items-center justify-center border border-edge text-mute transition-colors group-hover:border-accent group-hover:text-accent">
                    <span className="text-sm">▣</span>
                  </div>
                  <p className="mt-3 text-xs font-bold text-white">{b.name}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-mute">
                    {b.desc}
                  </p>
                  <p className="mt-2 text-[9px] font-bold uppercase tracking-widest text-mute">
                    Locked
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-edge bg-panel">
            <div className="flex items-center gap-3 border-b border-edge px-6 py-3">
              <span className="text-[10px] font-bold text-accent">04</span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-mute">
                Transmission Log
              </p>
            </div>
            <div className="px-6 py-6">
              <p className="text-sm text-mute">
                No transmissions yet. Quest results, streaks and Orb messages
                will appear here.
              </p>
              <div className="mt-4 space-y-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 border border-edge/60 bg-abyss px-3 py-2"
                  >
                    <span className="h-1.5 w-1.5 animate-blink bg-accent" />
                    <span className="text-[11px] text-mute">
                      Signal awaiting…
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <p className="animate-fade-up mt-6 text-center text-[11px] text-mute" style={reveal(7)}>
          Joined {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </div>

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
