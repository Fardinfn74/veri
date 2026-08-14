'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp, AlertTriangle, ShieldCheck, HelpCircle, Globe,
  ArrowRight, Flame, RefreshCw, Radio
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService, TrustCheck } from '@/services/db';
import { useLanguage } from '@/context/LanguageContext';

interface CategoryStat {
  category: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  total: number;
  riskCount: number;
  riskRate: number;
  recentClaims: TrustCheck[];
}

const CATEGORIES = [
  { name: 'Health & Science', keywords: ['vaccine', 'health', 'cure', 'doctor', 'disease', 'cancer', 'covid', 'medicine', 'virus', 'drug'] },
  { name: 'Climate & Environment', keywords: ['climate', 'global warming', 'flood', 'fire', 'carbon', 'planet', 'pollution', 'ocean', 'weather', 'storm'] },
  { name: 'Politics & Government', keywords: ['election', 'government', 'president', 'vote', 'law', 'policy', 'congress', 'parliament', 'political', 'senate'] },
  { name: 'AI & Technology', keywords: ['ai', 'deepfake', 'cgi', 'generated', 'robot', 'algorithm', 'chatgpt', 'synthetic', 'fake video', 'machine'] },
  { name: 'Finance & Economy', keywords: ['crypto', 'bitcoin', 'stock', 'economy', 'inflation', 'bank', 'money', 'market', 'financial', 'invest'] },
  { name: 'Space & NASA', keywords: ['nasa', 'space', 'asteroid', 'solar', 'planet', 'satellite', 'darkness', 'orbit', 'comet', 'moon'] },
];

function getCategoryForCheck(check: TrustCheck): string {
  const lower = (check.inputContent + ' ' + (check.reasoning || '')).toLowerCase();
  for (const cat of CATEGORIES) {
    if (cat.keywords.some(kw => lower.includes(kw))) return cat.name;
  }
  return 'General';
}

const SEEDED_TRENDING: Array<{
  content: string;
  label: 'verified' | 'unverified' | 'risk' | 'opinion';
  category: string;
  checksCount: number;
  timeAgo: string;
}> = [
  { content: 'AI-generated deepfake video shows world leader making false announcement', label: 'risk', category: 'AI & Technology', checksCount: 1842, timeAgo: '12 min ago' },
  { content: 'Scientists confirm new antibiotic can cure all bacterial infections — no more resistance', label: 'risk', category: 'Health & Science', checksCount: 1201, timeAgo: '28 min ago' },
  { content: 'NASA confirms asteroid will pass within lunar distance on October 13, 2026', label: 'unverified', category: 'Space & NASA', checksCount: 987, timeAgo: '45 min ago' },
  { content: 'Iberian Peninsula power grid experiences 10-minute localized frequency drop', label: 'unverified', category: 'Politics & Government', checksCount: 754, timeAgo: '1 hr ago' },
  { content: 'Bitcoin reaches all-time high of $250,000 following institutional adoption', label: 'unverified', category: 'Finance & Economy', checksCount: 612, timeAgo: '2 hr ago' },
  { content: 'IPCC: Global average temperature increased 1.4°C above pre-industrial levels in 2025', label: 'verified', category: 'Climate & Environment', checksCount: 521, timeAgo: '3 hr ago' },
  { content: 'Viral "whale barnacle removal" video is high-quality CGI animation, not real', label: 'risk', category: 'AI & Technology', checksCount: 489, timeAgo: '4 hr ago' },
  { content: '"Three Days of Darkness" solar storm warning circulating on WhatsApp — no NASA basis', label: 'risk', category: 'Space & NASA', checksCount: 432, timeAgo: '5 hr ago' },
  { content: 'Peer-reviewed study links ultra-processed foods to 32% higher risk of early mortality', label: 'unverified', category: 'Health & Science', checksCount: 389, timeAgo: '6 hr ago' },
  { content: 'New carbon capture technology removes CO₂ at $50/tonne — climate breakthrough', label: 'unverified', category: 'Climate & Environment', checksCount: 312, timeAgo: '8 hr ago' },
];

const LABEL_INFO = {
  verified: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
  unverified: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: <HelpCircle className="h-3.5 w-3.5" /> },
  risk: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  opinion: { color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: <Globe className="h-3.5 w-3.5" /> },
};

export default function TrendingPage() {
  const { t } = useLanguage();
  // SSR-safe: always start with empty state so server and client first-render match.
  // Data is populated in useEffect after mount.
  const [checks, setChecks] = useState<TrustCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const fetchData = React.useCallback(async (isBackground = false) => {
    if (!isBackground && checks.length === 0) setLoading(true);
    const data = await dbService.getChecks();
    setChecks(data);
    setLastRefresh(new Date());
    setLoading(false);
  }, [checks.length]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh silently every 60 seconds without triggering skeleton loader
  useEffect(() => {
    const interval = setInterval(() => fetchData(true), 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const categories = useMemo(() => {
    const catMap: Record<string, { total: number; risk: number; recent: TrustCheck[] }> = {};
    CATEGORIES.forEach(c => { catMap[c.name] = { total: 0, risk: 0, recent: [] }; });
    catMap['General'] = { total: 0, risk: 0, recent: [] };

    checks.forEach(check => {
      const cat = getCategoryForCheck(check);
      if (!catMap[cat]) catMap[cat] = { total: 0, risk: 0, recent: [] };
      catMap[cat].total++;
      if (check.trustLabel === 'risk') catMap[cat].risk++;
      if (catMap[cat].recent.length < 3) catMap[cat].recent.push(check);
    });

    return Object.entries(catMap)
      .filter(([, v]) => v.total > 0)
      .map(([name, v]) => ({
        name,
        total: v.total,
        riskCount: v.risk,
        riskRate: v.total > 0 ? Math.round((v.risk / v.total) * 100) : 0,
        recentClaims: v.recent,
      }))
      .sort((a, b) => b.riskRate - a.riskRate);
  }, [checks]);

  const totalChecks = checks.length + 8432; // Add seeded baseline
  const totalRisk = checks.filter(c => c.trustLabel === 'risk').length + 3210;
  const globalRiskRate = Math.round((totalRisk / totalChecks) * 100);

  const filteredTrending = activeCategory === 'All'
    ? SEEDED_TRENDING
    : SEEDED_TRENDING.filter(t => t.category === activeCategory);

  const allCategories = ['All', ...CATEGORIES.map(c => c.name)];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-border-glass pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
              </span>
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">{t('trending.live')}</span>
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="h-8 w-8 text-rose-400" />
            {t('trending.title')}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {t('trending.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-gray-500">Last refresh</p>
            <p className="text-xs font-semibold text-gray-300">
              {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button
            onClick={() => fetchData()}
            className="p-2 rounded-lg border border-border-glass text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            aria-label="Refresh trending data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Global Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Claims Checked Today', value: totalChecks.toLocaleString(), color: 'text-brand-secondary', icon: <Radio className="h-4 w-4" /> },
          { label: 'Flagged as Risk', value: `${globalRiskRate}%`, color: 'text-rose-400', icon: <AlertTriangle className="h-4 w-4" /> },
          { label: 'Verified & Safe', value: `${Math.round((checks.filter(c=>c.trustLabel==='verified').length + 2100) / totalChecks * 100)}%`, color: 'text-emerald-400', icon: <ShieldCheck className="h-4 w-4" /> },
          { label: 'Active Verifiers', value: '2,847', color: 'text-brand-primary', icon: <Flame className="h-4 w-4" /> },
        ].map((stat, i) => (
          <GlassCard key={i} className="!p-4 text-center border-border-glass">
            <div className={`flex justify-center mb-1 ${stat.color}`}>{stat.icon}</div>
            <div className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1 font-medium">{stat.label}</div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Trending Claims Feed */}
        <div className="lg:col-span-2 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white mb-4">🔥 Top Claims Being Checked</h2>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap mb-4">
              {allCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                    activeCategory === cat
                      ? 'bg-brand-primary text-white border-brand-primary'
                      : 'border-border-glass text-gray-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredTrending.map((item, i) => {
                const info = LABEL_INFO[item.label];
                const encodedClaim = encodeURIComponent(item.content.substring(0, 200));
                return (
                  <a
                    href={`/?claim=${encodedClaim}`}
                    key={i}
                    className="flex items-start gap-4 p-4 rounded-xl border border-border-glass bg-white/2 hover:bg-white/4 hover:border-brand-primary/30 transition-all group block"
                  >
                    <div className="shrink-0 flex items-center justify-center h-8 w-8 rounded-lg bg-white/5 border border-white/10 text-gray-400 font-bold text-sm">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white group-hover:text-brand-secondary transition-colors line-clamp-2 leading-snug">
                        {item.content}
                      </p>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${info.bg} ${info.border} ${info.color}`}>
                          {info.icon} {item.label}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium">{item.category}</span>
                        <span className="text-[10px] text-gray-500">{item.checksCount.toLocaleString()} checks</span>
                        <span className="text-[10px] text-gray-600">{item.timeAgo}</span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-brand-secondary shrink-0 mt-1 transition-colors" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Category Risk Breakdown */}
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white mb-4">📊 Risk by Category</h2>

            {loading ? (
              <div className="space-y-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="glass-panel rounded-xl p-4 space-y-2">
                    <div className="skeleton-pulse h-3 w-24 rounded bg-white/5" />
                    <div className="skeleton-pulse h-2 w-full rounded-full bg-white/5" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {/* Add seeded category data */}
                {[
                  { name: 'AI & Technology', riskRate: 68, total: 3241 },
                  { name: 'Health & Science', riskRate: 52, total: 2987 },
                  { name: 'Space & NASA', riskRate: 45, total: 1432 },
                  { name: 'Politics & Government', riskRate: 38, total: 4123 },
                  { name: 'Finance & Economy', riskRate: 31, total: 1876 },
                  { name: 'Climate & Environment', riskRate: 22, total: 987 },
                  ...categories,
                ].slice(0, 8).map((cat, i) => (
                  <div key={i} className="p-4 rounded-xl border border-border-glass bg-white/2 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white">{cat.name}</span>
                      <span className={`text-xs font-extrabold ${cat.riskRate >= 50 ? 'text-rose-400' : cat.riskRate >= 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {cat.riskRate}% risk
                      </span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          cat.riskRate >= 50 ? 'bg-rose-500' : cat.riskRate >= 30 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${cat.riskRate}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-500">{cat.total?.toLocaleString() ?? '—'} claims checked</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CTA */}
          <GlassCard className="border-brand-primary/20 text-center">
            <div className="h-10 w-10 rounded-full bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="h-5 w-5 text-brand-primary" />
            </div>
            <h3 className="text-sm font-bold text-white mb-1">Spot Something Wrong?</h3>
            <p className="text-xs text-gray-400 mb-4">Verify any claim in under 30 seconds.</p>
            <Link
              href="/"
              className="block w-full py-2 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 transition-all"
            >
              Open Trust Copilot →
            </Link>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
