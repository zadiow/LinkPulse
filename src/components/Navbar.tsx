import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LinkPulseLogo } from './LinkPulseLogo';
import { MagneticButton } from './MagneticButton';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#F5F6F0]/85 backdrop-blur-md border-b border-[#141513]/10 py-3.5'
            : 'bg-transparent py-5 md:py-6'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => handleNavClick('#home')}
            data-cursor="HOME"
            className="relative z-10 flex items-center"
          >
            <LinkPulseLogo variant="dark" className="text-2xl md:text-[26px]" />
          </Link>

          {/* Desktop Nav Links — Home, About, Features (About BEFORE Features) */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                data-cursor="JUMP"
                className="group relative overflow-hidden h-5 flex items-center font-medium text-sm tracking-[-0.01em] text-[#141513]"
              >
                <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
                  {item.label}
                </span>
                <span className="absolute left-0 top-full inline-block text-[#141513] font-semibold transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
                  {item.label}
                </span>
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[#C8FF2E] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              data-cursor="LOGIN"
              className="group relative overflow-hidden px-4 py-2 text-sm font-medium text-[#141513]/80 hover:text-[#141513] transition-colors"
            >
              <span>Login</span>
            </Link>

            <MagneticButton
              type="button"
              onClick={() => navigate('/signup')}
              cursorLabel="START"
              className="group relative inline-flex items-center gap-2 bg-[#141513] text-[#F5F6F0] px-5 py-2.5 text-sm font-medium tracking-tight overflow-hidden transition-colors hover:bg-[#141513]"
            >
              <span className="absolute inset-0 bg-[#C8FF2E] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
              <span className="relative z-10 flex items-center gap-1.5 transition-colors duration-300 group-hover:text-[#141513]">
                Get Started
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </MagneticButton>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="md:hidden relative z-50 flex items-center justify-center w-10 h-10 border border-[#141513]/15 bg-[#F5F6F0]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Animated Mobile Menu — Same Order: Home, About, Features, Login, Get Started */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 bg-[#0E0F0D] text-[#F5F6F0] flex flex-col justify-between px-6 pt-28 pb-10 md:hidden"
          >
            <div className="flex flex-col gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5F6F0]/40 mb-2">
                NAVIGATION // 01
              </span>
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  initial={{ y: 32, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.12 + idx * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-4xl font-bold tracking-tight flex items-center justify-between border-b border-[#F5F6F0]/10 pb-3"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[#C8FF2E]">0{idx + 1}</span>
                </motion.a>
              ))}
            </div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="flex flex-col gap-3"
            >
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full py-3.5 border border-[#F5F6F0]/20 text-sm font-medium text-[#F5F6F0] text-center"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="w-full py-3.5 bg-[#C8FF2E] text-[#141513] text-sm font-semibold flex items-center justify-center gap-2"
              >
                Get Started
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
