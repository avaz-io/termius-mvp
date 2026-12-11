// Decorative background for hero sections: three soft drifting blobs and a
// dotted grid. Pure CSS (see .hero-* in globals.css); the animation is turned
// off for people who prefer reduced motion. Place inside a `relative isolate` parent.
export function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="hero-backdrop">
      <div className="hero-blob hero-blob-1" />
      <div className="hero-blob hero-blob-2" />
      <div className="hero-blob hero-blob-3" />
      <div className="hero-grid" />
    </div>
  );
}
