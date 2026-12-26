// Ornamental divider: ──── ◆ ────
export default function Divider({ label, className = "" }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="h-px flex-1 bg-edge" />
      {label ? (
        <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-mute">
          {label}
        </span>
      ) : (
        <span className="text-accent">◆</span>
      )}
      <span className="h-px flex-1 bg-edge" />
    </div>
  );
}
