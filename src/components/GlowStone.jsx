// Glowing crystal "stone" — placeholder art element.
// A frontend artist can replace this with real assets later;
// it reads CSS vars so it adapts to the active theme automatically.
export default function GlowStone({ className = "", style = {} }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none ${className}`}
      style={{
        clipPath:
          "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
        background:
          "linear-gradient(160deg, #3a3a3a 0%, #161616 45%, #050505 100%)",
        boxShadow: "0 0 60px 12px var(--accent-dim), inset 0 0 24px rgba(255,255,255,0.06)",
        ...style,
      }}
    />
  );
}
