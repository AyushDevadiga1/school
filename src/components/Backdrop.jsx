// Fixed ambient layer: grid + scanlines + vignette.
// Sits behind all content; pointer-events-none so it never blocks clicks.
export default function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-scanlines" />
      <div className="absolute inset-0 bg-vignette" />
    </div>
  );
}
