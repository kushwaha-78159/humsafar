"use client";

import { ArrowLeft, ArrowRight, Heart, Sparkles } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";

const floatingHearts = Array.from({ length: 30 }, (_, index) => index);
const burstHearts = Array.from({ length: 34 }, (_, index) => index);

export default function ForHemaPage() {
  const [letterOpen, setLetterOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const sendHearts = () => {
    setBurst((current) => current + 1);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBurst(0), 3600);
  };

  return (
    <main className="hema-page">
      <div className="hema-backdrop hema-backdrop-one" aria-hidden="true" />
      <div className="hema-backdrop hema-backdrop-two" aria-hidden="true" />
      <div className="hema-floating-hearts" aria-hidden="true">
        {floatingHearts.map((heart) => <span key={heart} className={`hema-floating-heart hema-floating-heart-${heart % 5}`} style={{ left: `${(heart * 37) % 100}%`, animationDelay: `${(heart % 10) * -1.9}s`, animationDuration: `${13 + (heart % 8) * 1.6}s`, "--heart-size": `${11 + (heart % 7) * 4}px` } as CSSProperties}>♥</span>)}
      </div>
      {burst > 0 && <div className="hema-heart-burst" key={burst} aria-hidden="true">{burstHearts.map((heart) => <span key={heart} style={{ left: `${(heart * 29) % 100}%`, animationDelay: `${(heart % 10) * 0.055}s`, "--burst-x": `${((heart * 19) % 150) - 75}px`, "--burst-rotation": `${heart * 43}deg` } as CSSProperties}>♥</span>)}</div>}

      <header className="hema-page-header">
        <a className="hema-back-link" href="/"><ArrowLeft size={16} /> Our story</a>
        <a className="hema-wordmark" href="/">my love<span>.</span></a>
        <span className="hema-header-note"><Heart size={13} fill="currentColor" /> Made for Hema</span>
      </header>

      <section className="hema-love-hero" data-entrance="rise">
        <div className="hema-orbit hema-orbit-outer" aria-hidden="true" />
        <div className="hema-orbit hema-orbit-inner" aria-hidden="true" />
        <div className="hema-heart-seal" aria-hidden="true"><Heart size={54} fill="currentColor" strokeWidth={1.3} /><Sparkles className="hema-seal-spark" size={19} /></div>
        <span className="hema-eyebrow"><i /> A little page, with all my love <i /></span>
        <h1>For Hema,<br /><em>my favorite heart.</em></h1>
        <p className="hema-hero-copy">Every 29th is a reason to celebrate us. Every other day is another chance to love you a little more.</p>
        <button className="hema-open-button" onClick={() => setLetterOpen((open) => !open)} aria-expanded={letterOpen} aria-controls="hema-love-letter">
          <Heart size={17} fill="currentColor" /> {letterOpen ? "Keep my heart open" : "Open my heart"} <span>{letterOpen ? "↑" : "↓"}</span>
        </button>
        <div className="hema-signature"><span>H</span><small>For Hema, always</small></div>
      </section>

      <section className={`hema-letter-wrap ${letterOpen ? "hema-letter-is-open" : ""}`} id="hema-love-letter" aria-hidden={!letterOpen} inert={!letterOpen}>
        <article className="hema-letter-card">
          <span className="hema-letter-kicker">Just between our hearts</span>
          <h2>My dearest Hema,</h2>
          <p>You are woven into the little things I look forward to and the big dreams I hold close. No perfect words could measure what you mean to me, but I hope this small page makes you feel it.</p>
          <p>I choose you in every chapter—in the laughter, the quiet moments, and all the ordinary days that become ours. Thank you for being my person and my favorite part of this story.</p>
          <p className="hema-letter-closing">I love you, Hema. Today, on every 29th, and always.</p>
          <span className="hema-letter-signoff">Always yours <Heart size={14} fill="currentColor" /></span>
          <span className="hema-letter-stamp" aria-hidden="true">♥</span>
        </article>
      </section>

      <section className="hema-love-note-section" data-entrance="rise">
        <span className="hema-note-kicker"><Sparkles size={14} /> A reminder for every day</span>
        <h2>I love you,<br /><em>Hema.</em></h2>
        <p>Not just on the special dates. Not just when the world is easy. In every little moment, my heart is right here with you.</p>
        <div className="hema-promises-row">
          <span><Heart size={14} fill="currentColor" /> I choose you</span>
          <span><Heart size={14} fill="currentColor" /> I am here</span>
          <span><Heart size={14} fill="currentColor" /> Always us</span>
        </div>
        <button className="hema-send-button" onClick={sendHearts}><Sparkles size={17} /> Send Hema a heart shower <Heart size={15} fill="currentColor" /></button>
        <p className="hema-burst-status" aria-live="polite">{burst > 0 ? "A little shower of love, just for you." : "Tap whenever you need a little reminder."}</p>
      </section>

      <footer className="hema-page-footer">
        <div className="hema-footer-heart"><Heart size={17} fill="currentColor" /></div>
        <p>One story. Two hearts. Always choosing each other.</p>
        <a href="/">Back to our story <ArrowRight size={15} /></a>
      </footer>
    </main>
  );
}
