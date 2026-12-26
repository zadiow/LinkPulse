import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { Activity, Globe, QrCode, Sliders, Zap } from 'lucide-react';
import { SplitText } from './SplitText';

gsap.registerPlugin(ScrollTrigger);

interface FeatureItem {
  id: string;
  num: string;
  title: string;
  tag: string;
  description: string;
  metric: string;
  icon: React.ReactNode;
}

const FEATURES: FeatureItem[] = [
  
  {
    id: 'custom',
    num: '01',
    title: 'Custom short links',
    tag: 'BRANDED SLUGS',
    description:
      'Attach your own domain and craft memorable, human-readable slugs that command trust and elevate click-through rates.',
    metric: '+38% CTR uplift',
    icon: <Globe className="w-5 h-5" />,
  },
  {
    id: 'qr',
    num: '02',
    title: 'QR code generation',
    tag: 'VECTOR MATRIX',
    description:
      'Every shortened link automatically compiles a crisp, high-contrast vector QR code ready for print, packaging, or live screens.',
    metric: 'SVG / PNG / EPS',
    icon: <QrCode className="w-5 h-5" />,
  },
  {
    id: 'management',
    num: '03',
    title: 'Link management',
    tag: 'LIFECYCLE CONTROL',
    description:
      'Update destination targets on the fly, schedule expiration windows, set geo-rules, and organize campaigns without breaking live links.',
    metric: 'Zero-downtime edits',
    icon: <Sliders className="w-5 h-5" />,
  },
  {
    id: 'analytics',
    num: '04',
    title: 'Click analytics',
    tag: 'LIVE TELEMETRY',
    description:
      'Watch every click arrive in real time—complete with referrer attribution, device fingerprints, city-level geo, and bot filtering.',
    metric: 'Real-time stream',
    icon: <Activity className="w-5 h-5" />,
  },
];

export const Features: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const featListRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: featListRef,
    offset: ['start 70%', 'end 40%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });
  const cardY = useTransform(smoothProgress, [0, 0.5, 1], [14, 0, -14]);
  const [customSlug, setCustomSlug] = useState('summer-drop');
  const [linkRules, setLinkRules] = useState({
    geoRouting: true,
    autoExpire: false,
    botShield: true,
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.feat-heading .split-unit',
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.04,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
          },
        }
      );

      gsap.fromTo(
        '.feat-row',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.feat-list',
            start: 'top 80%',
          },
        }
      );
      gsap.utils.toArray<HTMLElement>('.feat-row').forEach((row, idx) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeFeature = FEATURES[activeIdx];

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-16 md:py-22 px-5 md:px-10 bg-[#F5F6F0] text-[#141513]"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#141513]/15 pb-6 mb-10 md:mb-12">
          <div>
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#141513]/55 block mb-3">
              03 // CAPABILITIES
            </span>
            <h2 className="feat-heading font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[0.98]">
              <SplitText text="Built for velocity." mode="words" />
            </h2>
          </div>
          <p className="max-w-md text-base text-[#141513]/70 leading-relaxed">
            Five core primitives engineered as one cohesive instrument. Hover or select any capability to inspect its live engine.
          </p>
        </div>

        {/* Asymmetric Split: Editorial Index (Left) + Sticky Interactive Stage (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Editorial Feature Index */}
          <div
            ref={featListRef}
            className="feat-list lg:col-span-7 divide-y divide-[#141513]/15 border-t border-b border-[#141513]/15"
          >
            {FEATURES.map((feat, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={feat.id}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  
                  className={`feat-row group cursor-pointer py-5 md:py-6 transition-colors duration-300 ${
                    isActive ? 'bg-[#141513]/[0.025]' : 'hover:bg-[#141513]/[0.015]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 px-2 md:px-4">
                    <div className="flex items-start gap-5 md:gap-8">
                      <span
                        className={`font-mono text-xs pt-2 transition-colors duration-300 ${
                          isActive ? 'text-[#141513] font-semibold' : 'text-[#141513]/40'
                        }`}
                      >
                        {feat.num}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141513]">
                            {feat.title}
                          </h3>
                          <span
                            className={`font-mono text-[10px] tracking-[0.14em] px-2.5 py-0.5 uppercase transition-colors duration-300 ${
                              isActive
                                ? 'bg-[#C8FF2E] text-[#141513] font-semibold'
                                : 'border border-[#141513]/20 text-[#141513]/60'
                            }`}
                          >
                            {feat.tag}
                          </span>
                        </div>
                        <p className="mt-3 text-sm md:text-base text-[#141513]/70 max-w-xl leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`shrink-0 w-9 h-9 flex items-center justify-center border transition-all duration-300 ${
                        isActive
                          ? 'border-[#141513] bg-[#141513] text-[#C8FF2E]'
                          : 'border-[#141513]/15 text-[#141513]/50 group-hover:border-[#141513]'
                      }`}
                    >
                      {feat.icon}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Interactive Micro-Visualizer */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <motion.div
              style={{ y: cardY }}
              className="bg-[#0E0F0D] text-[#F5F6F0] p-6 md:p-7 border border-[#141513] min-h-[340px] flex flex-col justify-between relative overflow-hidden will-change-transform"
            >
              <motion.div
                style={{ scaleX: smoothProgress }}
                className="absolute top-0 left-0 right-0 h-[2px] bg-[#C8FF2E] origin-left"
              />
              <div className="flex items-center justify-between border-b border-[#F5F6F0]/12 pb-4">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#C8FF2E] tracking-[0.16em]">
                  <span className="h-2 w-2 rounded-full bg-[#C8FF2E]" />
                  <span>MODULE {activeFeature.num} // {activeFeature.tag}</span>
                </div>
                <span className="font-mono text-[11px] text-[#F5F6F0]/50">
                  {activeFeature.metric}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFeature.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="my-auto py-8"
                >
                  {activeFeature.id === 'instant' && (
                    <div className="space-y-4 font-mono">
                      <div className="text-xs text-[#F5F6F0]/50">GLOBAL EDGE RESOLUTION</div>
                      {[
                        { city: 'FRA // FRANKFURT', ms: 9 },
                        { city: 'IAD // VIRGINIA', ms: 11 },
                        { city: 'HND // TOKYO', ms: 14 },
                        { city: 'GRU // SÃO PAULO', ms: 16 },
                      ].map((node) => (
                        <div key={node.city} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span>{node.city}</span>
                            <span className="text-[#C8FF2E]">{node.ms}ms</span>
                          </div>
                          <div className="h-1.5 bg-[#F5F6F0]/10 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${100 - node.ms * 3}%` }}
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                              className="h-full bg-[#C8FF2E]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeFeature.id === 'custom' && (
                    <div className="space-y-5">
                      <div className="font-mono text-xs text-[#F5F6F0]/50">
                        LIVE SLUG COMPOSER
                      </div>
                      <div className="border border-[#F5F6F0]/20 bg-[#171916] p-4 font-mono text-sm flex items-center gap-1">
                        <span className="text-[#F5F6F0]/45">go.yourbrand.com/</span>
                        <input
                          type="text"
                          value={customSlug}
                          onChange={(e) =>
                            setCustomSlug(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))
                          }
                          aria-label="Custom slug preview"
                          className="bg-transparent text-[#C8FF2E] font-semibold focus:outline-none w-full"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['summer-drop', 'press-kit', 'q4-deck', 'vip-access'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setCustomSlug(preset)}
                            className="font-mono text-[11px] px-2.5 py-1 border border-[#F5F6F0]/15 hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition-colors"
                          >
                            /{preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeFeature.id === 'qr' && (
                    <div className="flex items-center gap-6">
                      <div className="relative bg-[#F5F6F0] p-3 w-36 h-36 grid grid-cols-7 gap-1 shrink-0">
                        {Array.from({ length: 49 }).map((_, i) => {
                          const on = (i * 11 + 3) % 2 === 0 || i < 7 || i % 7 === 0;
                          return (
                            <div
                              key={i}
                              className={on ? 'bg-[#141513]' : 'bg-transparent'}
                            />
                          );
                        })}
                        <motion.div
                          animate={{ y: [0, 120, 0] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute left-0 right-0 top-2 h-[2px] bg-[#C8FF2E] shadow-[0_0_8px_#C8FF2E]"
                        />
                      </div>
                      <div className="font-mono text-xs space-y-2 text-[#F5F6F0]/75">
                        <div className="text-[#C8FF2E]">VECTOR MATRIX READY</div>
                        <p className="text-[#F5F6F0]/50 leading-relaxed">
                          High-contrast error correction (Level H). Zero pixelation at billboard scale.
                        </p>
                      </div>
                    </div>
                  )}

                  {activeFeature.id === 'management' && (
                    <div className="space-y-3 font-mono text-xs">
                      <div className="text-[#F5F6F0]/50 mb-3">ACTIVE ROUTING RULES</div>
                      {[
                        { key: 'geoRouting', label: 'GEO-TARGETED REDIRECTS' },
                        { key: 'autoExpire', label: 'AUTO-EXPIRE AFTER 30D' },
                        { key: 'botShield', label: 'BOT & CRAWLER SHIELD' },
                      ].map((rule) => {
                        const enabled = linkRules[rule.key as keyof typeof linkRules];
                        return (
                          <button
                            key={rule.key}
                            type="button"
                            onClick={() =>
                              setLinkRules((prev) => ({
                                ...prev,
                                [rule.key]: !prev[rule.key as keyof typeof linkRules],
                              }))
                            }
                            className="w-full flex items-center justify-between p-3.5 border border-[#F5F6F0]/15 hover:border-[#F5F6F0]/35 transition-colors"
                          >
                            <span>{rule.label}</span>
                            <span
                              className={`px-2 py-0.5 text-[10px] font-semibold ${
                                enabled
                                  ? 'bg-[#C8FF2E] text-[#141513]'
                                  : 'bg-[#F5F6F0]/10 text-[#F5F6F0]/50'
                              }`}
                            >
                              {enabled ? 'ACTIVE' : 'OFF'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {activeFeature.id === 'analytics' && (
                    <div className="space-y-4">
                      <div className="flex items-baseline justify-between font-mono">
                        <span className="text-xs text-[#F5F6F0]/50">CLICKS / LAST 24H</span>
                        <span className="text-2xl font-bold text-[#C8FF2E]">48,912</span>
                      </div>
                      <svg viewBox="0 0 320 90" className="w-full h-24">
                        <motion.polyline
                          fill="none"
                          stroke="#C8FF2E"
                          strokeWidth="2.5"
                          points="0,75 35,62 70,68 105,40 140,48 175,22 210,30 245,14 280,20 320,6"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                        />
                      </svg>
                      <div className="grid grid-cols-3 gap-2 font-mono text-[10px] text-[#F5F6F0]/60 border-t border-[#F5F6F0]/10 pt-3">
                        <span>DIRECT 42%</span>
                        <span>SOCIAL 36%</span>
                        <span>QR SCAN 22%</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="border-t border-[#F5F6F0]/12 pt-4 flex items-center justify-between font-mono text-[11px] text-[#F5F6F0]/45">
                <span>LINKPULSE ENGINE</span>
                <span>INTERACTIVE PREVIEW</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
