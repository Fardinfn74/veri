'use client';

import React from 'react';

interface VeriLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  glow?: boolean;
  animated?: boolean;
}

export const VeriLogo: React.FC<VeriLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  glow = true,
  animated = true,
}) => {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  const textSizes = {
    sm: 'text-lg tracking-[0.2em]',
    md: 'text-2xl tracking-[0.22em]',
    lg: 'text-4xl tracking-[0.24em]',
    xl: 'text-5xl tracking-[0.26em]',
  };

  const glowClass = glow ? (animated ? 'animate-veri-glow' : 'veri-logo-glow') : '';

  return (
    <div className={`inline-flex items-center gap-3 select-none group ${className}`}>
      {/* ── Vector Icon Emblem ── */}
      <div className={`relative flex items-center justify-center shrink-0 ${iconSizes[size]}`}>
        {/* Ambient Backlight Bloom */}
        {glow && (
          <div
            className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-brand-primary/40 via-brand-secondary/40 to-cyan-300/30 blur-md pointer-events-none opacity-80 group-hover:opacity-100 group-hover:blur-lg transition-all duration-300"
            aria-hidden="true"
          />
        )}

        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`w-full h-full relative z-10 transition-transform duration-300 group-hover:scale-105 ${glowClass}`}
          aria-hidden="true"
        >
          <defs>
            {/* Background Gradient */}
            <linearGradient id="veri-bg-glass" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#1e1b4b" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#030712" stopOpacity="0.95" />
            </linearGradient>

            {/* Glowing Outer Border */}
            <linearGradient id="veri-border-glow" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
              <stop offset="35%" stopColor="#818cf8" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#c084fc" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.9" />
            </linearGradient>

            {/* Left Prism Facet (Cyan/Teal Gradient) */}
            <linearGradient id="veri-facet-left" x1="12" y1="14" x2="34" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="40%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            {/* Right Prism Facet (Violet/Indigo Gradient) */}
            <linearGradient id="veri-facet-right" x1="52" y1="14" x2="30" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="45%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>

            {/* Center Core Diamond */}
            <linearGradient id="veri-core-shine" x1="32" y1="22" x2="32" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#a5f3fc" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>

            {/* Glass Specular Glare */}
            <linearGradient id="veri-specular" x1="10" y1="8" x2="54" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Flare Glow Filter */}
            <filter id="veri-star-flare" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Badge Background with Rounded Squircle */}
          <rect
            x="4"
            y="4"
            width="56"
            height="56"
            rx="16"
            fill="url(#veri-bg-glass)"
            stroke="url(#veri-border-glow)"
            strokeWidth="1.5"
          />

          {/* Top Glass Specular Arc */}
          <path
            d="M 6 20 C 6 11 11 6 20 6 L 44 6 C 53 6 58 11 58 20 C 58 16 48 10 32 10 C 16 10 6 16 6 20 Z"
            fill="url(#veri-specular)"
          />

          {/* Left Wing Facet of "V" */}
          <path
            d="M 14 16 L 25 16 L 32 43 L 24.5 43 Z"
            fill="url(#veri-facet-left)"
          />

          {/* Left Inner Chiseled Highlight */}
          <path
            d="M 21 16 L 25 16 L 32 43 L 29 43 Z"
            fill="#ffffff"
            fillOpacity="0.25"
          />

          {/* Right Wing Facet of "V" */}
          <path
            d="M 50 16 L 39 16 L 32 43 L 39.5 43 Z"
            fill="url(#veri-facet-right)"
          />

          {/* Right Inner Chiseled Highlight */}
          <path
            d="M 43 16 L 39 16 L 32 43 L 35 43 Z"
            fill="#ffffff"
            fillOpacity="0.25"
          />

          {/* Central Keystone Diamond (Trust Prism Core) */}
          <path
            d="M 32 22 L 39 33 L 32 44 L 25 33 Z"
            fill="url(#veri-core-shine)"
          />

          {/* Apex Bottom Diamond Spike */}
          <path
            d="M 26 43 L 38 43 L 32 52 Z"
            fill="url(#veri-border-glow)"
          />

          {/* Center Light Flare (Star of Truth) */}
          <path
            d="M 32 17 L 33.8 23.2 L 40 25 L 33.8 26.8 L 32 33 L 30.2 26.8 L 24 25 L 30.2 23.2 Z"
            fill="#ffffff"
            filter="url(#veri-star-flare)"
          />
        </svg>
      </div>

      {/* ── Wordmark: VERI ── */}
      {showText && (
        <span
          className={`font-black uppercase font-mono veri-text-glow ${textSizes[size]} transition-all duration-300 group-hover:brightness-110`}
          style={{ letterSpacing: '0.18em' }}
        >
          VERI
        </span>
      )}
    </div>
  );
};
