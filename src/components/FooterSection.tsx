import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LinkPulseLogo } from './LinkPulseLogo';
import { MagneticButton } from './MagneticButton';

export const FooterSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Final Editorial CTA Band (No Pricing) */}
      <section className="py-24 md:py-32 px-5 md:px-10 bg-[#0E0F0D] text-[#F5F6F0] border-t border-[#F5F6F0]/10">
        <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-3xl">
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#C8FF2E] block mb-4">
              04 // READY TO CONNECT
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-[0.96]">
              Give every link a <span className="text-[#C8FF2E]">pulse.</span>
            </h2>
            <p className="mt-6 text-base md:text-lg text-[#F5F6F0]/65 max-w-xl leading-relaxed">
              Create your free LinkPulse account to shorten URLs, generate vector QR codes, and monitor real-time click analytics—with zero paywalls or limits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <MagneticButton
              type="button"
              onClick={() => navigate('/signup')}
              cursorLabel="SIGNUP"
              className="inline-flex items-center gap-2.5 bg-[#C8FF2E] text-[#141513] px-7 py-4 text-sm font-semibold hover:bg-[#d8ff66] transition-colors"
            >
              <span>Create Free Account</span>
              <ArrowUpRight className="w-4 h-4" />
            </MagneticButton>

            <Link
              to="/login"
              data-cursor="LOGIN"
              className="inline-flex items-center gap-2 px-7 py-4 border border-[#F5F6F0]/25 text-sm font-medium text-[#F5F6F0] hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition-colors"
            >
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Infinite Marquee Strip */}
      <div className="bg-[#C8FF2E] text-[#141513] py-3.5 overflow-hidden border-y border-[#141513]">
        <div className="flex w-max animate-marquee font-mono text-xs font-semibold tracking-[0.2em] uppercase">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6 flex items-center gap-6">
              <span>EVERY LINK HAS A PULSE</span>
              <span>•</span>
              <span>100% FREE PLATFORM</span>
              <span>•</span>
              <span>REAL-TIME TELEMETRY</span>
              <span>•</span>
            </span>
          ))}
        </div>
      </div>

      {/* Editorial Footer */}
      <footer className="bg-[#F5F6F0] text-[#141513] py-14 px-5 md:px-10 border-t border-[#141513]/12">
        <div className="mx-auto max-w-[1440px] flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <LinkPulseLogo variant="dark" className="text-3xl" />
            <p className="font-mono text-xs text-[#141513]/55 mt-2">
              Shorten, manage, and understand every link.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-[#141513]/70">
            <a href="#home" className="hover:text-[#141513]">HOME</a>
            <a href="#about" className="hover:text-[#141513]">ABOUT</a>
            <a href="#features" className="hover:text-[#141513]">FEATURES</a>
            <Link to="/login" className="hover:text-[#141513]">LOGIN</Link>
            <Link to="/signup" className="hover:text-[#141513]">GET STARTED</Link>
          </div>

          <div className="font-mono text-xs text-[#141513]/50">
            © {new Date().getFullYear()} LINKPULSE. ALL SIGNALS ACTIVE.
          </div>
        </div>
      </footer>
    </>
  );
};
