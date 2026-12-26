import { useEffect, useRef, useState } from "react";
import { getCurrentUser } from "../lib/auth";

// Scripted mock conversation with the Orb.
// Each node: { text, options: [{ label, next } | { label, close: true }] }
const SCRIPT = {
  0: {
    text: "Scholar detected. I am the Orb — witness to all thy trials. How may I aid thee?",
    options: [
      { label: "Tell me of the portals", next: 1 },
      { label: "What are quests?", next: 2 },
      { label: "The Heroes' Court?", next: 4 },
      { label: "Just passing through", close: true },
    ],
  },
  1: {
    text: "Four portals stir in the Realm: Mathematics ∆, Science ◉, History ☾, Literature ❧. Each guards its own trials and rewards.",
    options: [
      { label: "And the quests?", next: 2 },
      { label: "What of the Heroes?", next: 4 },
      { label: "Farewell, Orb", close: true },
    ],
  },
  2: {
    text: "Quests are trials woven by thy teachers. Clear them, gain XP, and thy skills attune to each subject. Thy first trial awaits above.",
    options: [
      { label: "I am ready", close: true },
      { label: "Tell me of the portals", next: 1 },
      { label: "The Heroes' Court?", next: 4 },
    ],
  },
  4: {
    text: "The Heroes' Court is sealed. Legends and mentors await those who prove themselves worthy. Its secrets shall unseal in time.",
    options: [
      { label: "I will earn my place", close: true },
      { label: "Back to the portals", next: 1 },
    ],
  },
};

const orbBtn = (
  <span className="relative flex h-8 w-8 items-center justify-center">
    <span className="pulse-ring absolute inset-0 rounded-full border border-accent" />
    <span
      className="pulse-ring absolute inset-0 rounded-full border border-accent"
      style={{ animationDelay: "1.3s" }}
    />
    <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-accent">
      <span className="h-1.5 w-1.5 rounded-full bg-abyss" />
    </span>
  </span>
);

export default function OrbChat() {
  const [open, setOpen] = useState(false);
  const [node, setNode] = useState(0);
  const [typing, setTyping] = useState(false);
  const [history, setHistory] = useState([]); // [{from:'orb'|'user', text}]
  const bottomRef = useRef(null);

  const current = SCRIPT[node];
  const user = getCurrentUser();
  const greeting = user
    ? `Scholar ${user.name.split(" ")[0]} detected. Thy attunement stands at Level ${user.level}. How may I aid thee?`
    : SCRIPT[0].text;
  const replyText = node === 0 ? greeting : current.text;

  // when node changes or panel opens, show typing then reveal message
  useEffect(() => {
    if (!open) return;
    setTyping(true);
    const t = setTimeout(() => {
      setTyping(false);
      setHistory((h) => [...h, { from: "orb", text: replyText }]);
    }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node, open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, typing]);

  const choose = (opt) => {
    setHistory((h) => [...h, { from: "user", text: opt.label }]);
    if (opt.close) {
      setTimeout(() => setOpen(false), 400);
      return;
    }
    // node change triggers the effect: typing indicator -> orb reply
    setNode(opt.next);
  };

  const reset = () => {
    setHistory([]);
    setNode(0);
  };

  return (
    <>
      {/* chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-40 flex w-[22rem] max-w-[calc(100vw-3rem)] flex-col border border-edge bg-panel shadow-2xl">
          {/* header */}
          <div className="flex items-center justify-between border-b border-edge px-4 py-3">
            <div className="flex items-center gap-2.5">
              {orbBtn}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-white">
                  The Orb
                </p>
                <p className="text-[9px] uppercase tracking-widest text-mute">
                  <span className="animate-blink text-accent">●</span> online —
                  mock oracle
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={reset}
                title="Restart conversation"
                className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-mute transition-colors hover:text-white"
              >
                ↺
              </button>
              <button
                onClick={() => setOpen(false)}
                className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-mute transition-colors hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {/* messages */}
          <div className="max-h-80 min-h-48 space-y-3 overflow-y-auto p-4">
            {history.map((m, i) => (
              <div
                key={i}
                className={`border px-3 py-2 text-sm leading-relaxed ${
                  m.from === "orb"
                    ? "border-edge bg-abyss text-fog"
                    : "ml-8 border-accent-soft bg-abyss text-white"
                }`}
              >
                {m.text}
              </div>
            ))}
            {typing && (
              <div className="flex gap-1.5 border border-edge bg-abyss px-3 py-2.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 animate-blink bg-accent"
                    style={{ animationDelay: `${i * 0.25}s` }}
                  />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* options */}
          <div className="border-t border-edge p-3">
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-mute">
              Choose thy question
            </p>
            <div className="space-y-1.5">
              {(typing ? [] : current.options).map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => choose(opt)}
                  className="w-full border border-edge bg-abyss px-3 py-2 text-left text-xs font-semibold text-fog transition-colors hover:border-accent hover:text-white"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* orb button */}
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (!open) reset();
        }}
        title="Consult the Orb"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 border border-edge bg-panel/90 px-4 py-3 backdrop-blur-sm transition-colors hover:border-accent"
      >
        {orbBtn}
        <span className="text-left">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-white">
            The Orb
          </span>
          <span className="block text-[9px] uppercase tracking-widest text-mute">
            <span className="animate-blink text-accent">●</span> online
          </span>
        </span>
      </button>
    </>
  );
}
