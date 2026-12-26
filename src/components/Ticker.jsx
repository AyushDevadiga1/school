// Infinite marquee ticker strip.
export default function Ticker({ items, className = "" }) {
  const row = [...items, ...items];
  return (
    <div className={`overflow-hidden border-y border-edge bg-panel/60 ${className}`}>
      <div className="animate-marquee flex w-max items-center gap-8 py-2 whitespace-nowrap">
        {row.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-[0.3em] text-mute"
          >
            {t}
            <span className="text-accent">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
