// Scattered decorative glyphs — placeholder "rune field".
// Positions are deterministic so the layout is stable across renders.
const RUNES = [
  { ch: "ᚠ", x: "6%", y: "18%", s: "text-2xl", r: "-12deg", o: 0.1 },
  { ch: "ᚱ", x: "12%", y: "64%", s: "text-xl", r: "8deg", o: 0.07 },
  { ch: "✦", x: "22%", y: "8%", s: "text-lg", r: "0deg", o: 0.12 },
  { ch: "ᚲ", x: "78%", y: "12%", s: "text-2xl", r: "14deg", o: 0.09 },
  { ch: "◇", x: "88%", y: "30%", s: "text-xl", r: "0deg", o: 0.08 },
  { ch: "ᚺ", x: "70%", y: "72%", s: "text-xl", r: "-10deg", o: 0.1 },
  { ch: "✧", x: "45%", y: "4%", s: "text-lg", r: "0deg", o: 0.1 },
  { ch: "ᛟ", x: "93%", y: "78%", s: "text-2xl", r: "6deg", o: 0.08 },
  { ch: "◆", x: "3%", y: "85%", s: "text-lg", r: "0deg", o: 0.09 },
  { ch: "☽", x: "55%", y: "92%", s: "text-xl", r: "0deg", o: 0.07 },
  { ch: "ᛞ", x: "34%", y: "78%", s: "text-xl", r: "10deg", o: 0.08 },
  { ch: "✦", x: "64%", y: "55%", s: "text-sm", r: "0deg", o: 0.06 },
];

export default function RuneField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {RUNES.map((r, i) => (
        <span
          key={i}
          className={`absolute ${r.s} text-accent`}
          style={{
            left: r.x,
            top: r.y,
            opacity: r.o,
            transform: `rotate(${r.r})`,
          }}
        >
          {r.ch}
        </span>
      ))}
    </div>
  );
}
