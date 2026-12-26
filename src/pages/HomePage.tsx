import React, { useState } from 'react';
import { CustomCursor } from '../components/CustomCursor';
import { Preloader } from '../components/Preloader';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { LinkPulseExperience } from '../components/LinkPulseExperience';
import { Features } from '../components/Features';
import { FooterSection } from '../components/FooterSection';

export const HomePage: React.FC = () => {
  const [preloaderDone, setPreloaderDone] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#F5F6F0] text-[#141513] bg-grain">
      <CustomCursor />

      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <Navbar />

      <main>
        <Hero ready={preloaderDone} />
        <LinkPulseExperience />
        <Features />
      </main>

      <FooterSection />
    </div>
  );
};
