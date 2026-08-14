interface HeroProps {
  onStart: () => void;
}

export function Hero({ onStart }: HeroProps) {
  return (
    <header className="hero">
      <div className="hero-inner">
        <p className="hero-eyebrow">An interactive guide</p>
        <h1 className="hero-title">
          The real cost of&nbsp;<span className="hero-accent">AI</span>
        </h1>
        <p className="hero-lede">
          Every message you send an AI model is billed by the <strong>token</strong> —
          tiny fragments of text. This page shows what tokens are, how much
          different models charge for them, and — with a live ticker you can
          drive yourself — how fast the meter runs as your prompts and documents
          grow.
        </p>
        <button type="button" className="btn btn-primary hero-cta" onClick={onStart}>
          Start scrolling ↓
        </button>
        <p className="hero-note">
          Numbers here are <em>illustrative estimates</em> for teaching, not a
          billing tool.
        </p>
      </div>
    </header>
  );
}
