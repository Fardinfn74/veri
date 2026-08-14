'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame, Sparkles, History, Award, CheckCircle, AlertTriangle,
  HelpCircle as QuestionIcon, ShieldCheck, User, Shield, Zap,
  BarChart2, TrendingUp, Star, Clock
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService, TrustCheck } from '@/services/db';
import { useLanguage } from '@/context/LanguageContext';

// ─── Mini Sparkline Chart ─────────────────────────────────────────────────────
function SparklineChart({ checks }: { checks: TrustCheck[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const LABEL_COLORS: Record<string, string> = {
    verified: '#10b981',
    risk: '#ef4444',
    unverified: '#f59e0b',
    opinion: '#8b5cf6',
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || checks.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W;
    canvas.height = H;
    ctx.clearRect(0, 0, W, H);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (H / 4) * i);
      ctx.lineTo(W, (H / 4) * i);
      ctx.stroke();
    }

    // Draw bars (last 14 checks)
    const recent = checks.slice(0, 14).reverse();
    const barW = Math.floor(W / (recent.length + 1));
    const gap = Math.floor(barW * 0.25);

    // Helper: cross-browser rounded rect (roundRect not in all browsers)
    const drawRoundRect = (
      c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number
    ) => {
      if (w < 2 * r) r = w / 2;
      if (h < 2 * r) r = h / 2;
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, 0);
      c.arcTo(x, y + h, x, y, 0);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    };

    recent.forEach((check, i) => {
      const x = i * barW + gap;
      const color = LABEL_COLORS[check.trustLabel] || '#6b7280';
      const barHeight = check.trustLabel === 'verified' ? H * 0.7
        : check.trustLabel === 'risk' ? H * 0.9
        : check.trustLabel === 'unverified' ? H * 0.55
        : H * 0.4;

      // Gradient fill
      const grad = ctx.createLinearGradient(0, H - barHeight, 0, H);
      grad.addColorStop(0, color + 'CC');
      grad.addColorStop(1, color + '33');
      ctx.fillStyle = grad;
      drawRoundRect(ctx, x, H - barHeight, barW - gap * 2, barHeight, 3);
      ctx.fill();
    });
  }, [checks]);

  if (checks.length === 0) return null;

  return (
    <div className="w-full h-28 relative">
      <canvas ref={canvasRef} className="w-full h-full" style={{ display: 'block' }} />
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[9px] text-gray-600 font-medium px-1 mt-1">
        <span>{checks.length > 14 ? '14 checks ago' : `${checks.length} checks ago`}</span>
        <span>Most recent</span>
      </div>
    </div>
  );
}

// ─── XP Level System ─────────────────────────────────────────────────────────
function getLevelInfo(xp: number) {
  const levels = [
    { min: 0,    max: 199,  level: 1, title: 'Rookie',       color: 'text-gray-400' },
    { min: 200,  max: 499,  level: 2, title: 'Tracker',      color: 'text-blue-400' },
    { min: 500,  max: 999,  level: 3, title: 'Guardian',     color: 'text-brand-primary' },
    { min: 1000, max: 1999, level: 4, title: 'Investigator', color: 'text-brand-secondary' },
    { min: 2000, max: 3999, level: 5, title: 'Truth Seeker', color: 'text-amber-400' },
    { min: 4000, max: 7999, level: 6, title: 'MIL Champion', color: 'text-emerald-400' },
    { min: 8000, max: Infinity, level: 7, title: 'Veri Legend', color: 'text-gradient-purple-blue' },
  ];
  const current = levels.find(l => xp >= l.min && xp <= l.max) || levels[0];
  const next = levels[current.level] || current;
  const progress = current.max === Infinity ? 100 : Math.round(((xp - current.min) / (current.max - current.min)) * 100);
  const xpToNext = current.max === Infinity ? 0 : current.max - xp + 1;
  return { ...current, next, progress, xpToNext };
}

export default function Profile() {
  const router = useRouter();
  const { t } = useLanguage();
  // SSR-safe defaults — always start with the same values on server and client.
  // Real data is loaded in useEffect after mount to avoid hydration mismatches.
  const [streak, setStreak] = useState({ currentStreak: 0, longestStreak: 0, xp: 0 });
  const [tier, setTier] = useState<'Free' | 'Pro' | 'Team' | 'School'>('Free');
  const [history, setHistory] = useState<TrustCheck[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      const [uStreak, uTier, uHistory] = await Promise.all([
        dbService.getUserStreak(),
        dbService.getUserTier(),
        dbService.getChecks(),
      ]);
      setStreak(uStreak);
      setTier(uTier);
      setHistory(uHistory);
      setHistoryLoading(false);
    };
    loadStats();
  }, []);

  const getLabelColor = (label: string) => {
    switch (label) {
      case 'verified':   return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'risk':       return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'opinion':    return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default:           return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    }
  };

  const getLabelIcon = (label: string) => {
    switch (label) {
      case 'verified': return <CheckCircle className="h-3.5 w-3.5" />;
      case 'risk':     return <AlertTriangle className="h-3.5 w-3.5" />;
      case 'opinion':  return <Sparkles className="h-3.5 w-3.5" />;
      default:         return <QuestionIcon className="h-3.5 w-3.5" />;
    }
  };

  // Stats
  const totalChecks = history.length;
  const riskCaught = history.filter(c => c.trustLabel === 'risk').length;
  const verifiedCount = history.filter(c => c.trustLabel === 'verified').length;
  const riskRate = totalChecks > 0 ? Math.round((riskCaught / totalChecks) * 100) : 0;
  const levelInfo = getLevelInfo(streak.xp);


  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-border-glass pb-6 mb-8 gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white border border-white/10">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{t('profile.title')}</h1>
            <p className="text-gray-400 text-xs mt-1" suppressHydrationWarning>
              {t('profile.tier')}: <span className="text-brand-secondary font-bold">{tier}</span>
              {' • '}{t('profile.level')} <span className={`font-bold ${levelInfo.color}`}>{levelInfo.level} — {levelInfo.title}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold">
            <Flame className="h-4 w-4 fill-current" />
            {streak.currentStreak} {t('profile.days')}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-secondary/10 border border-brand-secondary/20 text-brand-secondary font-bold">
            <Sparkles className="h-4 w-4 fill-current" />
            {streak.xp} XP
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-1">
          {/* Level & XP Card */}
          <GlassCard className="border-brand-primary/25 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 h-36 w-36 rounded-full bg-brand-primary/10 blur-3xl pointer-events-none" />
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
              <Shield className="h-4.5 w-4.5 text-brand-primary" />
              {t('profile.credentials')}
            </h3>

            <div className="space-y-4">
              {/* Current Level */}
              <div className="p-3 bg-brand-primary/10 border border-brand-primary/20 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-400 font-bold uppercase">Level {levelInfo.level}</span>
                  <span className={`text-sm font-extrabold ${levelInfo.color}`}>{levelInfo.title}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-brand-primary to-brand-secondary h-full rounded-full transition-all duration-700"
                    style={{ width: `${levelInfo.progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 mt-1.5">
                  <span>{streak.xp} XP</span>
                  {levelInfo.xpToNext > 0 && <span>+{levelInfo.xpToNext} to Level {levelInfo.level + 1}</span>}
                </div>
              </div>

              {[
                { label: t('profile.daily_streak'), value: `${streak.currentStreak} ${t('profile.days')}`, icon: <Flame className="h-5 w-5 fill-current" />, color: 'text-orange-400' },
                { label: t('profile.total_xp'), value: `${streak.xp}`, icon: <Sparkles className="h-5 w-5 fill-current" />, color: 'text-brand-secondary' },
                { label: t('profile.best_streak'), value: `${streak.longestStreak} ${t('profile.days')}`, icon: <Star className="h-4.5 w-4.5" />, color: 'text-amber-400' },
              ].map((stat, i) => (
                <div key={i} className="p-3 bg-white/3 border border-border-glass rounded-xl flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-bold uppercase">{stat.label}</span>
                  <span className={`text-lg font-extrabold ${stat.color} flex items-center gap-1`}>
                    {stat.icon}{stat.value}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Stats Card */}
          <GlassCard className="border-brand-secondary/20">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-1.5">
              <BarChart2 className="h-4.5 w-4.5 text-brand-secondary" />
              {t('profile.impact')}
            </h3>
            <div className="space-y-3">
              {[
                { label: t('profile.total_checks'), value: totalChecks, color: 'text-white' },
                { label: t('profile.risk_caught'), value: riskCaught, color: 'text-rose-400' },
                { label: t('profile.verified_safe'), value: verifiedCount, color: 'text-emerald-400' },
                { label: t('profile.risk_rate'), value: `${riskRate}%`, color: riskRate > 40 ? 'text-rose-400' : 'text-amber-400' },
              ].map((stat, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-medium">{stat.label}</span>
                  <span className={`font-extrabold ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Activity Chart */}
          {history.length > 0 && (
            <GlassCard>
              <div className="flex items-center gap-2 mb-4 border-b border-border-glass pb-3">
                <TrendingUp className="h-5 w-5 text-brand-secondary" />
                <h3 className="text-base font-bold text-white">{t('profile.activity')}</h3>
                <span className="text-xs text-gray-500 ml-1">(last {Math.min(14, history.length)} {t('profile.checks_unit')})</span>
              </div>
              <SparklineChart checks={history} />
              <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-border-glass">
                {[
                  { label: t('profile.verified_label'), color: 'bg-emerald-400' },
                  { label: t('profile.risk_label'), color: 'bg-rose-400' },
                  { label: t('profile.unverified_label'), color: 'bg-amber-400' },
                  { label: t('profile.opinion_label'), color: 'bg-purple-400' },
                ].map(l => (
                  <div key={l.label} className="flex items-center gap-1.5 text-xs text-gray-400">
                    <span className={`h-2 w-2 rounded-sm ${l.color}`} />
                    {l.label}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* History */}
          <GlassCard className="border-border-glass">
            <div className="flex items-center gap-2 mb-6 border-b border-border-glass pb-3">
              <History className="h-5 w-5 text-gray-400" />
              <h3 className="text-lg font-bold text-white">{t('profile.logs')}</h3>
              {history.length > 0 && (
                <span className="text-xs text-gray-500 ml-auto">{history.length} {t('profile.total')}</span>
              )}
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-10 gap-3">
                <span className="animate-spin rounded-full h-6 w-6 border-2 border-brand-primary border-t-transparent" />
                <span className="text-sm text-gray-500">{t('profile.loading')}</span>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <Zap className="h-10 w-10 text-gray-600 mx-auto" />
                <p className="text-sm text-gray-400 font-medium">{t('profile.no_checks')}</p>
                <p className="text-xs text-gray-500">{t('profile.no_checks_hint')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((check) => (
                  <div
                    key={check.id}
                    onClick={() => router.push(`/report/${check.id}`)}
                    className="p-4 rounded-xl bg-white/2 hover:bg-white/4 border border-border-glass hover:border-brand-primary/35 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && router.push(`/report/${check.id}`)}
                  >
                    <div className="space-y-1 sm:max-w-[70%]">
                      <p className="text-sm text-white font-bold line-clamp-2 leading-relaxed">
                        {check.inputType === 'url' ? check.inputContent : `"${check.inputContent}"`}
                      </p>
                      <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
                        <Clock className="h-3 w-3" />
                        {check.inputType} · {new Date(check.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </span>
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between shrink-0 gap-2">
                      <span className={`flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold capitalize border ${getLabelColor(check.trustLabel)}`}>
                        {getLabelIcon(check.trustLabel)}
                        {check.trustLabel}
                        {check.confidence !== undefined && (
                          <span className="text-[10px] opacity-70 ml-0.5">{check.confidence}%</span>
                        )}
                      </span>
                      <span className="text-[10px] text-gray-400 italic">#{check.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
