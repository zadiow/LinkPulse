import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { SplitText } from './SplitText';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  ready: boolean;
}

export const Hero: React.FC<HeroProps> = ({ ready }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const pulseVisualRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;

    const ctx = gsap.context(() => {
      const units = sectionRef.current?.querySelectorAll('.hero-headline .split-unit');
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      if (units && units.length > 0) {
        tl.fromTo(
          units,
          { yPercent: 115, rotateZ: 2.5, opacity: 0 },
          { yPercent: 0, rotateZ: 0, opacity: 1, duration: 0.95, stagger: 0.045 }
        );
      }

      tl.fromTo(
        '.hero-fade',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.09 },
        '-=0.55'
      );

      tl.fromTo(
        '.hero-visual-node',
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1, ease: 'power3.out' },
        '-=0.7'
      );

      if (pulseVisualRef.current) {
        gsap.to(pulseVisualRef.current, {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-[#F5F6F0] bg-arch-grid flex flex-col justify-between"
    >
      {/* Parallax Pulse Constellation Backdrop */}
      <div
        ref={pulseVisualRef}
        aria-hidden="true"
        className="hero-visual-node pointer-events-none absolute right-[-12%] top-[12%] md:right-[-4%] md:top-[10%] w-[520px] h-[520px] md:w-[760px] md:h-[760px] opacity-80"
      >
        <svg viewBox="0 0 600 600" className="w-full h-full">
          <defs>
            <radialGradient id="pulseGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C8FF2E" stopOpacity="0.35" />
              <stop offset="65%" stopColor="#C8FF2E" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#C8FF2E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="300" r="260" fill="url(#pulseGlow)" />
          <circle
            cx="300"
            cy="300"
            r="230"
            fill="none"
            stroke="#141513"
            strokeOpacity="0.08"
            strokeDasharray="4 8"
          />
          <circle
            cx="300"
            cy="300"
            r="165"
            fill="none"
            stroke="#141513"
            strokeOpacity="0.12"
          />
          <circle
            cx="300"
            cy="300"
            r="98"
            fill="none"
            stroke="#C8FF2E"
            strokeWidth="1.5"
            strokeOpacity="0.7"
          />
          <line x1="300" y1="30" x2="300" y2="570" stroke="#141513" strokeOpacity="0.07" />
          <line x1="30" y1="300" x2="570" y2="300" stroke="#141513" strokeOpacity="0.07" />
          <g className="origin-[300px_300px] animate-[spin_28s_linear_infinite]">
            <circle cx="300" cy="70" r="5" fill="#141513" />
            <circle cx="530" cy="300" r="4" fill="#C8FF2E" stroke="#141513" strokeWidth="1.5" />
          </g>
          <g className="origin-[300px_300px] animate-[spin_18s_linear_infinite_reverse]">
            <circle cx="135" cy="300" r="4.5" fill="#141513" />
          </g>
          <circle cx="300" cy="300" r="14" fill="#C8FF2E" />
          <circle cx="300" cy="300" r="5" fill="#141513" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 md:px-10 my-auto">
        {/* Top Metadata Strip */}
        <div className="hero-fade flex flex-wrap items-center justify-between gap-4 border-b border-[#141513]/12 pb-4 mb-10 md:mb-14">
          <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#141513]/70">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8FF2E] opacity-80" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C8FF2E] ring-1 ring-[#141513]/30" />
            </span>
            <span>PULSE NETWORK // 100% FREE PLATFORM</span>
          </div>
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#141513]/55">
            48 GLOBAL EDGE NODES — 11MS AVG ROUTING
          </div>
        </div>

        {/* Main Editorial Headline */}
        <div className="max-w-5xl">
          <h1 className="hero-headline font-display text-[clamp(3.1rem,8.4vw,7.6rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[#141513]">
            <SplitText text="Every link" mode="chars" />
            <br />
            <SplitText text="has a pulse." mode="chars" />
          </h1>

          <p className="hero-fade mt-7 md:mt-9 max-w-xl text-lg md:text-xl leading-relaxed text-[#141513]/75 font-normal">
            Shorten, manage, and understand every link. One simple platform to keep everything connected.
          </p>
        </div>

        {/* Pure Editorial CTAs (No URL Shortener on Homepage) */}
        <div className="hero-fade mt-10 md:mt-12 flex flex-wrap items-center gap-4">
          <MagneticButton
            type="button"
            onClick={() => navigate('/signup')}
            cursorLabel="JOIN"
            className="group relative inline-flex items-center gap-2.5 bg-[#141513] text-[#F5F6F0] px-7 py-4 text-sm font-semibold tracking-tight overflow-hidden"
          >
            <span className="absolute inset-0 bg-[#C8FF2E] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
            <span className="relative z-10 flex items-center gap-2 transition-colors duration-300 group-hover:text-[#141513]">
              Get Started Free
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' })}
            data-cursor="SCROLL"
            className="inline-flex items-center gap-2 px-6 py-4 border border-[#141513]/25 text-sm font-medium text-[#141513] hover:border-[#141513] hover:bg-[#141513]/[0.03] transition-colors"
          >
            <span>Explore How It Works</span>
            <ArrowDownRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Live Telemetry Strip */}
        <div className="hero-fade mt-16 md:mt-24 pt-6 border-t border-[#141513]/12 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'PULSE LATENCY', value: '11.4 ms' },
            { label: 'LINKS ROUTED / DAY', value: '142.8 M' },
            { label: 'QR & ANALYTICS', value: 'INCLUDED FREE' },
            { label: 'ANALYTICS STREAM', value: 'REAL-TIME' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#141513]/50 uppercase">
                {stat.label}
              </div>
              <div className="font-display text-xl md:text-2xl font-bold tracking-tight text-[#141513] mt-1">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
