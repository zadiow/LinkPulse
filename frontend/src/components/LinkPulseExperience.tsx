import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LinkPulseLogo } from './LinkPulseLogo';

gsap.registerPlugin(ScrollTrigger);

export const LinkPulseExperience: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const conduitLineRef = useRef<SVGLineElement>(null);
  const coreRingRef = useRef<SVGCircleElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const lastStageRef = useRef<number>(1);
  const [activeStage, setActiveStage] = useState(1);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({
          paused: true,
          onUpdate: function () {
            const pct = Math.round(this.progress() * 100);
            if (progressRef.current) {
              progressRef.current.textContent = `${String(pct).padStart(3, '0')}%`;
            }
            const nextStage = pct < 34 ? 1 : pct < 68 ? 2 : 3;
            if (nextStage !== lastStageRef.current) {
              lastStageRef.current = nextStage;
              setActiveStage(nextStage);
            }
          },
        });

        tl.fromTo(
          '.exp-long-url',
          { x: -60, opacity: 0.35 },
          { x: 0, opacity: 1, duration: 1.0, ease: 'power2.out' }
        )
          .fromTo(
            conduitLineRef.current,
            { strokeDashoffset: 600 },
            { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' },
            0.3
          )
          .fromTo(
            '.exp-core',
            { scale: 0.78, opacity: 0.4 },
            { scale: 1.05, opacity: 1, duration: 1.2, ease: 'power2.inOut' },
            0.75
          )
          .fromTo(
            coreRingRef.current,
            { strokeDashoffset: 553 },
            { strokeDashoffset: 0, duration: 1.5, ease: 'power1.inOut' },
            0.75
          )
          .fromTo(
            '.exp-short-url',
            { x: 70, opacity: 0, scale: 0.9 },
            { x: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' },
            1.7
          )
          .fromTo(
            '.exp-telemetry-pill',
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.18, duration: 0.55, ease: 'power2.out' },
            2.2
          );

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
          onEnter: () => tl.play(),
        });
      });

      mm.add('(max-width: 1023px)', () => {
        gsap.fromTo(
          '.exp-mobile-stage',
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.15,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#0E0F0D] text-[#F5F6F0] bg-arch-grid-dark"
    >
      <div className="min-h-screen flex flex-col justify-between pt-20 pb-8 md:pt-24 md:pb-10 px-5 md:px-10 overflow-hidden">
      {/* Top Editorial Bar */}
      <div className="mx-auto w-full max-w-[1440px] flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F6F0]/12 pb-3.5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#C8FF2E] tracking-[0.18em] uppercase">
            02 // THE LINKPULSE EXPERIENCE
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs text-[#F5F6F0]/55">
          <span>SIGNAL COMPRESSION</span>
          <span ref={progressRef} className="text-[#C8FF2E] tabular-nums font-semibold">
            000%
          </span>
        </div>
      </div>

      {/* Center Kinetic Transformation Stage */}
      <div ref={trackRef} className="mx-auto w-full max-w-[1440px] my-auto py-4 md:py-6">
        <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[0.98] max-w-2xl">
            From sprawling noise to a{' '}
            <span className="text-[#C8FF2E]">living signal.</span>
          </h2>
          <p className="font-mono text-xs md:text-sm text-[#F5F6F0]/60 max-w-sm leading-relaxed">
            Watch raw destination entropy pass through the LinkPulse edge core and emerge as trackable velocity.
          </p>
        </div>

        {/* SVG Signal Conduit (Desktop) */}
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 120"
            className="hidden lg:block w-full h-16 overflow-visible mb-[-32px]"
          >
            <line
              x1="40"
              y1="60"
              x2="1160"
              y2="60"
              stroke="rgba(245,246,240,0.12)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <line
              ref={conduitLineRef}
              x1="40"
              y1="60"
              x2="1160"
              y2="60"
              stroke="#C8FF2E"
              strokeWidth="2.5"
              strokeDasharray="600"
              strokeDashoffset="600"
            />
          </svg>

          {/* 3-Stage Spatial Sequence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* STAGE 1: LONG URL */}
            <div className="exp-long-url exp-mobile-stage lg:col-span-4 border border-[#F5F6F0]/15 bg-[#151714] p-5 relative">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#F5F6F0]/45 mb-4">
                <span>INPUT // RAW LONG URL</span>
                <span>118 CHARS</span>
              </div>
              <div className="font-mono text-xs sm:text-sm leading-relaxed break-all text-[#F5F6F0]/80">
                <span className="text-[#F5F6F0]">https://www.enterprise-analytics.io/</span>
                <span className="text-[#F5F6F0]/45">
                  campaigns/2026/q4/global-launch?utm_source=newsletter&amp;utm_medium=email&amp;ref=9921_x
                </span>
              </div>
              <div className="mt-5 pt-3 border-t border-[#F5F6F0]/10 flex items-center justify-between font-mono text-[10px] text-[#F5F6F0]/40">
                <span>ENTROPY: HIGH</span>
                <span>READABILITY: 12%</span>
              </div>
            </div>

            {/* STAGE 2: LINKPULSE CORE */}
            <div className="exp-core exp-mobile-stage lg:col-span-4 flex flex-col items-center justify-center py-2 relative">
              <div className="relative w-36 h-36 md:w-44 md:h-44 flex items-center justify-center">
                <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="100"
                    cy="100"
                    r="88"
                    fill="none"
                    stroke="rgba(245,246,240,0.12)"
                    strokeWidth="1.5"
                  />
                  <circle
                    ref={coreRingRef}
                    cx="100"
                    cy="100"
                    r="88"
                    fill="none"
                    stroke="#C8FF2E"
                    strokeWidth="3"
                    strokeDasharray="553"
                    strokeDashoffset="553"
                  />
                </svg>

                <div className="relative z-10 flex flex-col items-center text-center">
                  <LinkPulseLogo variant="light" className="text-2xl" />
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#C8FF2E] mt-3 uppercase">
                    EDGE CORE
                  </span>
                  <span className="font-mono text-[10px] text-[#F5F6F0]/50 mt-1">
                    SHA-256 → 7B TOKEN
                  </span>
                </div>
              </div>
            </div>

            {/* STAGE 3: SHORT URL */}
            <div className="exp-short-url exp-mobile-stage lg:col-span-4 border border-[#C8FF2E]/50 bg-[#151714] p-5 relative shadow-[0_0_50px_rgba(200,255,46,0.08)]">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#C8FF2E] mb-4">
                <span>OUTPUT // PULSE LINK</span>
                <span>16 CHARS</span>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F6F0] flex items-center gap-2">
                <span>lnk.pls/</span>
                <span className="text-[#C8FF2E]">launch26</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {['GEO: GLOBAL', '11MS EDGE', 'QR READY', 'LIVE TELEMETRY'].map((tag) => (
                  <span
                    key={tag}
                    className="exp-telemetry-pill font-mono text-[10px] px-2.5 py-1 border border-[#F5F6F0]/15 text-[#F5F6F0]/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Stage Indicator */}
      <div className="mx-auto w-full max-w-[1440px] border-t border-[#F5F6F0]/12 pt-4 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-6">
          {[
            { id: 1, label: '01 INGEST' },
            { id: 2, label: '02 PULSE CORE' },
            { id: 3, label: '03 DISPATCH' },
          ].map((step) => (
            <span
              key={step.id}
              className={`transition-colors duration-300 ${
                activeStage === step.id ? 'text-[#C8FF2E]' : 'text-[#F5F6F0]/35'
              }`}
            >
              {step.label}
            </span>
          ))}
        </div>
        <span className="text-[#F5F6F0]/45">94.2% CHARACTER REDUCTION</span>
      </div>
      </div>
    </section>
  );
};
