import { useRef } from "react";
import { Hero } from "./components/Hero";
import { Section } from "./components/Section";
import { TokenExplainer } from "./components/TokenExplainer";
import { ModelTiers } from "./components/ModelTiers";
import { CostCompare } from "./components/CostCompare";
import { LivePlayground } from "./components/LivePlayground";
import { VoiceoverControl } from "./components/VoiceoverControl";
import { ThemeToggle } from "./components/ThemeToggle";

export default function App() {
  const startRef = useRef<HTMLDivElement>(null);

  const scrollToStart = () => {
    startRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="app">
      <div className="topbar">
        <span className="topbar-title">The real cost of AI</span>
        <div className="topbar-controls">
          <VoiceoverControl />
          <ThemeToggle />
        </div>
      </div>

      <Hero onStart={scrollToStart} />

      <div ref={startRef} />

      <Section
        id="tokens"
        narration="A token is a small chunk of text — roughly four characters. Models read and bill by the token, not the word."
      >
        <TokenExplainer />
      </Section>

      <Section
        id="models"
        narration="Models come in tiers. Smaller ones cost a fraction of the frontier models, and for many tasks they're all you need."
      >
        <ModelTiers />
      </Section>

      <Section
        id="compare"
        narration="The same prompt on a frontier model can cost about five times the cheapest one. Match the model to the job."
      >
        <CostCompare />
      </Section>

      <Section
        id="playground"
        narration="Now drive the meter yourself. Attach files, pick a reply length, and switch models — the model's reply is billed higher than what you send in."
      >
        <LivePlayground />
      </Section>

      <footer className="footer">
        <p>
          The takeaway: AI is cheap for small, everyday jobs and adds up when you
          feed it lots of context or reach for the biggest model. Knowing where
          the tokens go is how you keep the value high and the bill low.
        </p>
        <p className="fine-print">
          All figures are illustrative estimates for education, not billing.
        </p>
      </footer>
    </div>
  );
}
