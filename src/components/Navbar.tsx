'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Flame, CheckSquare, BookOpen, Trophy, CreditCard, Sparkles,
  Menu, X, User, PenTool, TrendingUp, GitCompare, ShieldAlert,
  Globe
} from 'lucide-react';
import { dbService } from '@/services/db';
import { VeriLogo } from '@/components/VeriLogo';
import { useLanguage } from '@/context/LanguageContext';
import { LANGUAGES, LanguageCode } from '@/services/translations';

export default function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [streak, setStreak] = useState(3);
  const [tier, setTier] = useState<'Free' | 'Pro' | 'Team' | 'School'>('Free');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const selectedLang = LANGUAGES.find(l => l.code === language) || LANGUAGES[0];

  useEffect(() => {
    setStreak(dbService.getUserStreakSync().currentStreak);
    setTier(dbService.getUserTierSync());

    const syncUserStats = () => {
      setStreak(dbService.getUserStreakSync().currentStreak);
      setTier(dbService.getUserTierSync());
    };

    window.addEventListener('storage', syncUserStats);
    window.addEventListener('veri-tier-updated', syncUserStats);
    window.addEventListener('veri-streak-updated', syncUserStats);

    return () => {
      window.removeEventListener('storage', syncUserStats);
      window.removeEventListener('veri-tier-updated', syncUserStats);
      window.removeEventListener('veri-streak-updated', syncUserStats);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setLangOpen(false);
  }, [pathname]);

  const handleLangSelect = (code: LanguageCode) => {
    setLanguage(code);
    setLangOpen(false);
  };

  const primaryNav = [
    { name: t('nav.copilot'), path: '/', icon: CheckSquare },
    { name: t('nav.compare'), path: '/compare', icon: GitCompare },
    { name: t('nav.trending'), path: '/trending', icon: TrendingUp },
    { name: t('nav.training'), path: '/training', icon: BookOpen },
  ];

  const secondaryNav = [
    { name: t('nav.leaderboard'), path: '/leaderboard', icon: Trophy },
    { name: t('nav.villains'), path: '/villains', icon: ShieldAlert },
    { name: t('nav.creator'), path: '/creator', icon: PenTool },
    { name: t('nav.pricing'), path: '/pricing', icon: CreditCard },
    { name: t('nav.profile'), path: '/profile', icon: User },
  ];

  const allNav = [...primaryNav, ...secondaryNav];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border-glass bg-[#030712]/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center" aria-label="VERI Home">
              <VeriLogo size="md" showText={true} />
            </Link>
          </div>

          {/* Desktop Primary Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'text-white bg-brand-primary/10 border border-brand-primary/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}

            {/* Divider */}
            <div className="h-5 w-px bg-border-glass mx-1" />

            {secondaryNav.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'text-white bg-brand-primary/10 border border-brand-primary/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Right side: Streak, Tier, Language, Profile */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Streak */}
            <Link
              href="/profile"
              title="Daily Verification Streak"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-semibold hover:bg-orange-500/15 transition-all"
            >
              <Flame className="h-4 w-4 fill-current animate-pulse" />
              <span>{streak} Day Streak</span>
            </Link>

            {/* Tier Badge */}
            <Link
              href="/pricing"
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border transition-all ${
                tier === 'Free'
                  ? 'bg-gray-500/10 border-gray-500/20 text-gray-400 hover:border-brand-primary/40'
                  : tier === 'Pro'
                  ? 'bg-brand-primary/20 border-brand-primary/30 text-brand-primary'
                  : 'bg-brand-secondary/20 border-brand-secondary/30 text-brand-secondary'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>{tier}</span>
            </Link>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-glass text-gray-400 hover:text-white hover:bg-white/5 text-xs font-bold transition-all"
                aria-label="Select language"
                aria-expanded={langOpen}
                aria-haspopup="listbox"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{selectedLang.flag}</span>
                <span>{selectedLang.code}</span>
              </button>

              {langOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-border-glass bg-[#0a0f1e]/95 backdrop-blur-xl shadow-2xl overflow-hidden z-50"
                  role="listbox"
                  aria-label="Language options"
                >
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      role="option"
                      aria-selected={selectedLang.code === lang.code}
                      onClick={() => handleLangSelect(lang.code)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all text-left ${
                        selectedLang.code === lang.code
                          ? 'bg-brand-primary/10 text-white font-bold'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="text-base">{lang.flag}</span>
                      <span>{lang.name}</span>
                      {selectedLang.code === lang.code && <span className="ml-auto text-brand-primary text-xs">✓</span>}
                    </button>
                  ))}
                  <div className="px-4 py-2 border-t border-border-glass bg-white/2">
                    <p className="text-[10px] text-brand-secondary font-semibold">{t('nav.lang_notice')}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Profile link */}
            <Link
              href="/profile"
              className={`p-2 rounded-lg border border-border-glass text-gray-400 hover:text-white hover:bg-white/5 transition-all ${
                pathname === '/profile' ? 'bg-brand-primary/10 border-brand-primary/20 text-white' : ''
              }`}
              aria-label="Profile"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Right */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span>{streak}d</span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg border border-border-glass text-gray-400 hover:text-white hover:bg-white/5 focus:outline-none"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border-glass bg-[#030712] px-4 pt-2 pb-4 space-y-1" role="navigation" aria-label="Mobile navigation">
          {allNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-3 rounded-lg text-base font-medium transition-all ${
                  isActive
                    ? 'text-white bg-brand-primary/10 border border-brand-primary/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-border-glass flex items-center justify-between px-3">
            <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-brand-primary/20 border border-brand-primary/30 text-brand-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{tier} Tier</span>
            </Link>

            {/* Mobile Language Selector */}
            <div className="flex gap-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLangSelect(lang.code)}
                  className={`text-sm px-1.5 py-0.5 rounded text-xs font-bold transition-all ${
                    selectedLang.code === lang.code
                      ? 'text-white bg-brand-primary/20'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                  title={lang.name}
                >
                  {lang.flag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Click-outside to close lang dropdown */}
      {langOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} aria-hidden="true" />
      )}
    </nav>
  );
}
