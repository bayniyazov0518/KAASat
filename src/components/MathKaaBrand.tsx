import React from 'react';

export const KaaPrefix: React.FC = () => (
  <>
    <span className="kaa-k">K</span>
    <span className="kaa-a1">A</span>
    <span className="kaa-a2">A</span>
  </>
);

export const MathKaaWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`font-display font-extrabold tracking-tight text-[var(--text-heading)] ${className}`}
  >
    Math
    <KaaPrefix />
  </span>
);

export const KaaSatWordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`font-display font-extrabold tracking-tight text-[var(--text-heading)] ${className}`}
  >
    <KaaPrefix />
    <span>Sat</span>
  </span>
);

export const MathKaaLogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => (
  <img
    src={`${import.meta.env.BASE_URL}MathKAA-logo.svg`}
    alt="MathKAA"
    width={size}
    height={size}
    className={`rounded-[11px] shrink-0 object-contain shadow-sm ${className}`}
  />
);
