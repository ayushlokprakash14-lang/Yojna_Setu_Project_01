import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="8" fill="#0F5132" />
    {/* Bridge arch representing Setu */}
    <path
      d="M5 22C7.5 14 11.8 11 16 11C20.2 11 24.5 14 27 22"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Deck line */}
    <path d="M4.5 22H27.5" stroke="#F4A261" strokeWidth="2.2" strokeLinecap="round" />
    {/* Pillars */}
    <path d="M10.5 15V22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M16 11.5V22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M21.5 15V22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    {/* Rising accent dot */}
    <circle cx="16" cy="7.5" r="1.75" fill="#F4A261" />
  </svg>
);
