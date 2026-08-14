'use client';

import React, { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
}

const COLORS = [
  '#8b5cf6', '#06b6d4', '#f43f5e', '#10b981',
  '#f59e0b', '#a78bfa', '#22d3ee', '#fb7185'
];

interface ConfettiCelebrationProps {
  active: boolean;
  onComplete?: () => void;
}

interface ConfettiPieceWithRotation extends ConfettiPiece {
  rotation: number;
}

export const ConfettiCelebration: React.FC<ConfettiCelebrationProps> = ({ active, onComplete }) => {
  const [pieces, setPieces] = useState<ConfettiPieceWithRotation[]>([]);

  useEffect(() => {
    if (!active) {
      return;
    }

    const generated: ConfettiPieceWithRotation[] = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      delay: Math.random() * 0.8,
      duration: 1.5 + Math.random() * 1.5,
      size: 6 + Math.random() * 8,
      rotation: Math.random() * 360,
    }));
    setPieces(generated);

    const timer = setTimeout(() => {
      setPieces([]);
      onComplete?.();
    }, 3500);

    return () => clearTimeout(timer);
  }, [active, onComplete]);

  if (!active || pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute top-0 rounded-sm"
          style={{
            left: `${piece.x}%`,
            width: `${piece.size}px`,
            height: `${piece.size * 0.4}px`,
            backgroundColor: piece.color,
            animation: `confetti-fall ${piece.duration}s ${piece.delay}s ease-in forwards`,
            transform: `rotate(${piece.rotation}deg)`,
          }}
        />
      ))}
    </div>
  );
};

interface StreakMilestoneToastProps {
  streak: number;
  onClose: () => void;
}

export const StreakMilestoneToast: React.FC<StreakMilestoneToastProps> = ({ streak, onClose }) => {
  const milestones: Record<number, { title: string; badge: string; color: string }> = {
    3:  { title: '3-Day Streak!', badge: '🔥 Fact Checker', color: 'from-orange-500 to-amber-500' },
    7:  { title: '1 Week Streak!', badge: '⚡ Truth Seeker', color: 'from-brand-primary to-brand-secondary' },
    14: { title: '2 Week Streak!', badge: '🛡️ Info Guardian', color: 'from-emerald-500 to-teal-500' },
    30: { title: '30-Day Legend!', badge: '🌟 MIL Champion', color: 'from-amber-400 to-rose-500' },
  };

  const info = milestones[streak];
  if (!info) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div className={`glass-panel rounded-2xl p-5 border border-white/20 shadow-2xl max-w-xs bg-gradient-to-br ${info.color} bg-opacity-20`}>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold text-white/70 uppercase tracking-wider">Milestone Unlocked!</p>
            <h3 className="text-lg font-extrabold text-white">{info.title}</h3>
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sm font-bold text-white">
              {info.badge}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white text-xs p-1"
            aria-label="Close milestone toast"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};
