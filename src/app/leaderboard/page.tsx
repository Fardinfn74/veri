'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, Flame, Sparkles, Medal, Users, ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService, LeaderboardEntry } from '@/services/db';
import { SkeletonLeaderboardRow } from '@/components/SkeletonCard';
import { useLanguage } from '@/context/LanguageContext';

export default function Leaderboard() {
  const { t } = useLanguage();
  // Always start empty so SSR and client first-render match (no hydration mismatch).
  // Data is loaded in useEffect after mount.
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'global' | 'school'>('global');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const data = await dbService.getLeaderboard();
      setEntries(data);
      setLoading(false);
    };
    fetchLeaderboard();
  }, []);

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="h-7 w-7 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Medal className="h-4.5 w-4.5 fill-current" />
          </div>
        );
      case 2:
        return (
          <div className="h-7 w-7 rounded-full bg-slate-300/20 border border-slate-300/40 flex items-center justify-center text-slate-300">
            <Medal className="h-4.5 w-4.5 fill-current" />
          </div>
        );
      case 3:
        return (
          <div className="h-7 w-7 rounded-full bg-amber-700/20 border border-amber-700/40 flex items-center justify-center text-amber-600">
            <Medal className="h-4.5 w-4.5 fill-current" />
          </div>
        );
      default:
        return (
          <div className="h-7 w-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 font-bold text-xs">
            {rank}
          </div>
        );
    }
  };

  const getTierStyle = (tier: string) => {
    switch (tier) {
      case 'Pro':
        return 'text-brand-primary border-brand-primary/20 bg-brand-primary/10';
      case 'School':
        return 'text-emerald-400 border-emerald-500/25 bg-emerald-500/10';
      case 'Team':
        return 'text-brand-secondary border-brand-secondary/25 bg-brand-secondary/10';
      default:
        return 'text-gray-400 border-white/10 bg-white/5';
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-amber-400" />
          {t('leaderboard.title')}
        </h1>
        <p className="text-gray-400 text-sm mt-2 max-w-md mx-auto">
          {t('leaderboard.subtitle')}
        </p>
      </div>

      {/* Tabs Selector */}
      <div className="flex justify-center border-b border-border-glass pb-4 mb-6">
        <button
          onClick={() => setActiveTab('global')}
          className={`flex items-center gap-1.5 pb-2 px-4 text-sm font-semibold border-b-2 transition-all -mb-[18px] ${
            activeTab === 'global'
              ? 'border-brand-primary text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Trophy className="h-4 w-4" />
          {t('leaderboard.tab_global')}
        </button>
        <button
          onClick={() => setActiveTab('school')}
          className={`flex items-center gap-1.5 ml-6 pb-2 px-4 text-sm font-semibold border-b-2 transition-all -mb-[18px] ${
            activeTab === 'school'
              ? 'border-brand-primary text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" />
          {t('leaderboard.tab_school')}
        </button>
      </div>

      {loading ? (
        <GlassCard className="border-border-glass overflow-hidden p-0">
          <div className="grid grid-cols-12 px-6 py-4 border-b border-border-glass text-xs font-bold text-gray-400 uppercase tracking-wider bg-white/2">
            <div className="col-span-2">{t('leaderboard.col_rank')}</div>
            <div className="col-span-4">{t('leaderboard.col_user')}</div>
            <div className="col-span-3 text-center">{t('leaderboard.col_streak')}</div>
            <div className="col-span-3 text-right">{t('leaderboard.col_xp')}</div>
          </div>
          <div className="divide-y divide-border-glass">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonLeaderboardRow key={i} />
            ))}
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {activeTab === 'school' && (
            <div className="p-4 rounded-xl bg-brand-primary/5 border border-brand-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{t('leaderboard.school_access')}</h4>
                <p className="text-xs text-gray-400 leading-relaxed max-w-md">
                  {t('leaderboard.school_desc')}
                </p>
              </div>
              <Link
                href="/pricing"
                className="flex items-center gap-1 shrink-0 py-2 px-4 rounded-lg bg-brand-primary text-white font-bold text-xs hover:opacity-90 transition-all"
              >
                {t('leaderboard.school_cta')}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          <GlassCard className="border-border-glass overflow-hidden p-0">
            {/* Table Header */}
            <div className="grid grid-cols-12 px-6 py-4 border-b border-border-glass text-xs font-bold text-gray-400 uppercase tracking-wider bg-white/2">
              <div className="col-span-2">{t('leaderboard.col_rank')}</div>
              <div className="col-span-4">{t('leaderboard.col_user')}</div>
              <div className="col-span-3 text-center">{t('leaderboard.col_streak')}</div>
              <div className="col-span-3 text-right">{t('leaderboard.col_xp')}</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-border-glass">
              {entries.map((entry, index) => {
                const rank = index + 1;
                const isSelf = entry.userId === 'currentUser';

                return (
                  <div
                    key={entry.userId}
                    className={`grid grid-cols-12 px-6 py-4.5 items-center text-sm transition-colors ${
                      isSelf ? 'bg-brand-primary/10 border-y border-brand-primary/20' : 'hover:bg-white/2'
                    }`}
                  >
                    {/* Rank */}
                    <div className="col-span-2 flex items-center">
                      {getRankBadge(rank)}
                    </div>

                    {/* User Profile */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className="flex flex-col">
                        <span className={`font-bold ${isSelf ? 'text-white' : 'text-gray-300'}`}>
                          {entry.name}
                        </span>
                        <span className={`w-fit mt-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${getTierStyle(entry.tier)}`}>
                          {entry.tier}
                        </span>
                      </div>
                    </div>

                    {/* Streak */}
                    <div className="col-span-3 text-center flex justify-center">
                      <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold w-fit">
                        <Flame className="h-3.5 w-3.5 fill-current" />
                        <span>{entry.streak}d</span>
                      </div>
                    </div>

                    {/* XP */}
                    <div className="col-span-3 text-right flex justify-end">
                      <div className="flex items-center gap-1 text-brand-secondary font-extrabold">
                        <Sparkles className="h-3.5 w-3.5 fill-current" />
                        <span>{entry.xp}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
