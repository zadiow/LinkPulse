import React from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  mode?: 'words' | 'chars';
  unitClassName?: string;
}

/**
 * Splits text into masked spans (.split-unit) for Tuccio Studio-style
 * overflow-hidden typographic reveals driven by GSAP.
 */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  mode = 'words',
  unitClassName = '',
}) => {
  if (mode === 'chars') {
    const words = text.split(' ');
    return (
      <span className={`inline-block ${className}`} aria-label={text}>
        {words.map((word, wIdx) => (
          <span key={wIdx} className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0">
            {word.split('').map((char, cIdx) => (
              <span key={cIdx} className="inline-block overflow-hidden align-bottom py-[0.04em]">
                <span className={`split-unit inline-block will-change-transform ${unitClassName}`}>
                  {char}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    );
  }

  const words = text.split(' ');
  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={idx}
          className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0 py-[0.04em]"
        >
          <span className={`split-unit inline-block will-change-transform ${unitClassName}`}>
            {word}
          </span>
        </span>
      ))}
    </span>
  );
};
