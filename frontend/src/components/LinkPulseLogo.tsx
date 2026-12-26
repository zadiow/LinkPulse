import React from 'react';

interface LinkPulseLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
  showPulseRing?: boolean;
}

/**
 * Faithful vector recreation of the LinkPulse wordmark + electric lime pulse dot.
 * Matches the attached brand mark: tight-tracked grotesque wordmark with the signature
 * baseline #C8FF2E circular pulse node.
 */
export const LinkPulseLogo: React.FC<LinkPulseLogoProps> = ({
  variant = 'dark',
  className = '',
  showPulseRing = true,
}) => {
  const textColor = variant === 'dark' ? 'text-[#141513]' : 'text-[#F5F6F0]';

  return (
    <span className={`inline-flex items-baseline select-none tracking-[-0.045em] font-bold ${textColor} ${className}`}>
      <span className="font-sans leading-none">LinkPulse</span>
      <span className="relative inline-flex items-center justify-center ml-[0.1em] self-end mb-[0.12em]">
        {showPulseRing && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#C8FF2E] animate-pulse-ring pointer-events-none"
          />
        )}
        <span
          aria-hidden="true"
          className="relative block w-[0.26em] h-[0.26em] rounded-full bg-[#C8FF2E]"
        />
      </span>
    </span>
  );
};
