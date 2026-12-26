import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LinkPulseLogo } from './LinkPulseLogo';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const counter = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      },
    });

    tl.to(counter, {
      val: 100,
      duration: 0.85,
      ease: 'power3.inOut',
      onUpdate: () => setCount(Math.round(counter.val)),
    })
      .to(
        progressBarRef.current,
        {
          scaleX: 1,
          duration: 0.85,
          ease: 'power3.inOut',
        },
        0
      )
      .to(containerRef.current, {
        yPercent: -100,
        duration: 0.7,
        ease: 'power4.inOut',
        delay: 0.08,
      });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0E0F0D] text-[#F5F6F0] px-6 py-8 md:px-12 md:py-10"
    >
      <div className="flex items-center justify-between font-mono text-xs tracking-widest uppercase text-[#F5F6F0]/50">
        <span>SYS // LINKPULSE ENGINE v4.2</span>
        <span>SIGNAL INITIALIZATION</span>
      </div>

      <div className="flex flex-col items-start gap-6">
        <LinkPulseLogo variant="light" className="text-4xl md:text-6xl" />
        <div className="w-full max-w-md h-[2px] bg-[#F5F6F0]/15 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full bg-[#C8FF2E] origin-left scale-x-0"
          />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <span className="font-mono text-xs text-[#F5F6F0]/50">
          CALIBRATING EDGE ROUTING...
        </span>
        <span className="font-mono text-4xl md:text-6xl font-medium tracking-tighter tabular-nums text-[#C8FF2E]">
          {String(count).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
};
