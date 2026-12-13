import { ArrowRight, LogOut, ShieldCheck } from 'lucide-react';

export default function AgeGate({ onEnter }) {
  return (
    <main className="age-gate">
      <div className="age-glow age-glow-green" />
      <div className="age-glow age-glow-red" />
      <section className="age-card" aria-labelledby="age-title">
        <div className="brand brand-large">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>JOi</span>
        </div>
        <div className="age-badge">18+</div>
        <p className="eyebrow">ADULTS ONLY</p>
        <h1 id="age-title">Before you enter.</h1>
        <p className="age-copy">
          JOi contains age-restricted material, including nudity and explicit sexual content
          loaded from RedGifs and Pornhub.
        </p>
        <p className="age-legal">
          By entering, you confirm that you are at least 18 years old, or the age of majority in
          your jurisdiction, and that viewing this material is legal where you are.
        </p>
        <button className="button button-primary button-full" onClick={onEnter}>
          I am 18 or older — enter <ArrowRight size={18} />
        </button>
        <button className="button button-ghost button-full" onClick={() => window.location.replace('https://www.google.com')}>
          <LogOut size={17} /> Leave
        </button>
        <div className="age-assurance">
          <ShieldCheck size={16} />
          <span>Your confirmation is stored only in this browser.</span>
        </div>
      </section>
      <p className="age-footer">Media and creators remain attributed to their source platforms.</p>
    </main>
  );
}
