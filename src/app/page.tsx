'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, FileText, Link2, Image as ImageIcon,
  UploadCloud, GitCompare, TrendingUp, ShieldCheck,
  Flame, Users, Globe, Sparkles
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService } from '@/services/db';
import { llmService } from '@/services/llm';
import { useLanguage } from '@/context/LanguageContext';

// ─── Animated Stat Counter ────────────────────────────────────────────────────
function Counter({ end, duration = 1800, suffix = '' }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const raf = useRef<number | null>(null);
  const startTime = useRef<number | null>(null);

  useEffect(() => {
    const animate = (ts: number) => {
      if (!startTime.current) startTime.current = ts;
      const elapsed = ts - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        raf.current = requestAnimationFrame(animate);
      }
    };
    raf.current = requestAnimationFrame(animate);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [end, duration]);

  return <span suppressHydrationWarning>{count.toLocaleString()}{suffix}</span>;
}

// ─── Cycling Trust Label Badge ─────────────────────────────────────────────────
const CYCLING_LABELS = [
  { label: 'verified', color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10', text: 'Verified ✓' },
  { label: 'risk', color: 'text-rose-400 border-rose-500/30 bg-rose-500/10', text: 'High Risk ⚠' },
  { label: 'unverified', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10', text: 'Needs Verification' },
  { label: 'opinion', color: 'text-purple-400 border-purple-500/30 bg-purple-500/10', text: 'Opinion' },
];

function CyclingBadge() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex(i => (i + 1) % CYCLING_LABELS.length), 2400);
    return () => clearInterval(timer);
  }, []);
  const current = CYCLING_LABELS[index];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-extrabold border transition-all duration-500 ${current.color}`}
    >
      {current.text}
    </span>
  );
}

// ─── Enhanced Use-Case Examples ────────────────────────────────────────────────
const USE_CASES = [
  {
    emoji: '🐋',
    title: 'Is This Video Real?',
    subtitle: 'Whale barnacle CGI — viral manipulation',
    type: 'text' as const,
    text: 'Giant whale barnacle-removal video shows a mechanical claw pulling off parasites.',
    label: 'risk',
    labelText: 'CGI / Fake',
    labelColor: 'text-rose-400',
  },
  {
    emoji: '⚡',
    title: 'Blackout Claim Check',
    subtitle: 'Spain/Portugal power — exaggerated news',
    type: 'url' as const,
    text: 'https://www.reuters.com/fact-check/',
    label: 'unverified',
    labelText: 'Exaggerated',
    labelColor: 'text-amber-400',
  },
  {
    emoji: '🌑',
    title: 'NASA Warning Forward',
    subtitle: '"3 Days of Darkness" WhatsApp message',
    type: 'text' as const,
    text: 'NASA warning: Three days of darkness is coming next month due to an unprecedented solar storm.',
    label: 'risk',
    labelText: 'Hoax',
    labelColor: 'text-rose-400',
  },
];

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();

  const [inputType, setInputType] = useState<'text' | 'url' | 'image'>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-fill from ?claim= query param (e.g. from Trending page)
  useEffect(() => {
    const claim = searchParams.get('claim');
    if (claim) {
      setInputType('text');
      setTextInput(decodeURIComponent(claim));
      // Scroll to the form after a short delay for render
      setTimeout(() => {
        document.getElementById('verify-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }
  }, [searchParams]);

  const handleExampleClick = (ex: typeof USE_CASES[0]) => {
    setInputType(ex.type);
    if (ex.type === 'text') setTextInput(ex.text);
    else setUrlInput(ex.text);
    // Scroll to form
    document.getElementById('verify-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let content = '';
    if (inputType === 'text') content = textInput;
    else if (inputType === 'url') content = urlInput;
    else content = imageFile ? `Uploaded Image: ${imageFile.name}` : 'Uploaded Screenshot';

    if (!content || content.trim().length < 5) {
      setError('Please provide a valid claim, URL, or image to analyze.');
      setLoading(false);
      return;
    }

    try {
      const analysis = await llmService.analyzeClaim(content, inputType, language);
      const saved = await dbService.saveCheck({
        userId: 'currentUser',
        inputType,
        inputContent: content,
        trustLabel: analysis.trustLabel,
        confidence: analysis.confidence,
        reasoning: analysis.reasoning,
        sources: analysis.sources,
        reflectQuestions: analysis.reflectQuestions,
        perspectivePanel: analysis.perspectivePanel,
      });
      await dbService.incrementStreak();
      window.dispatchEvent(new Event('veri-streak-updated'));
      router.push(`/report/${saved.id}`);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <div className="text-center mb-14">
        {/* Animated live badge */}
        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
            </span>
            {t('hero.badge')}
          </div>
          <CyclingBadge />
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
          <span className="block text-white">{t('hero.title1')}</span>
          <span className="block text-gradient-purple-blue">{t('hero.title2')}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-gray-400 sm:text-lg md:text-xl leading-relaxed">
          {t('hero.subtitle')}
        </p>

        {/* Live Stats */}
        <div className="flex items-center justify-center gap-8 mt-8 flex-wrap">
          {[
            { icon: <ShieldCheck className="h-4 w-4 text-brand-secondary" />, value: 8432, suffix: '+', label: t('hero.claims_checked') },
            { icon: <Users className="h-4 w-4 text-brand-primary" />, value: 2847, suffix: '', label: t('hero.verifiers') },
            { icon: <Globe className="h-4 w-4 text-emerald-400" />, value: 50, suffix: '+', label: t('hero.countries') },
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-2 text-sm" suppressHydrationWarning>
              {stat.icon}
              <span className="font-extrabold text-white">
                <Counter end={stat.value} suffix={stat.suffix} duration={1200 + i * 300} />
              </span>
              <span className="text-gray-500" suppressHydrationWarning>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-2 mt-4">
          <div className="flex -space-x-2">
            {['🎓', '📰', '🌍'].map((emoji, i) => (
              <div key={i} className="h-7 w-7 rounded-full border-2 border-[#030712] bg-gradient-to-br from-brand-primary/40 to-brand-secondary/40 flex items-center justify-center text-sm">
                {emoji}
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500" suppressHydrationWarning>
            {t('hero.social_proof')}
          </p>
        </div>
      </div>

      {/* ── Input Card + Quick Links ───────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto space-y-6">
        <GlassCard
          id="verify-form"
          className="border-brand-primary/20 shadow-brand-primary/5 shadow-2xl relative overflow-hidden"
        >
          {/* Ambient glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 h-48 w-48 rounded-full bg-brand-primary/10 blur-3xl pointer-events-none" />

          {/* Input Type Tabs */}
          <div className="flex border-b border-border-glass pb-4 mb-6" role="tablist">
            {[
              { key: 'text', icon: <FileText className="h-4 w-4" />, label: t('form.tab_text') },
              { key: 'url', icon: <Link2 className="h-4 w-4" />, label: t('form.tab_url') },
              { key: 'image', icon: <ImageIcon className="h-4 w-4" />, label: t('form.tab_image') },
            ].map(tab => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={inputType === tab.key}
                onClick={() => setInputType(tab.key as 'text' | 'url' | 'image')}
                className={`flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-all -mb-[18px] mr-6 ${
                  inputType === tab.key
                    ? 'border-brand-primary text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" id="verify-form-element">
            {inputType === 'text' && (
              <div className="space-y-2">
                <label htmlFor="claim-text" className="block text-sm font-medium text-gray-300">
                  {t('form.label_text')}
                </label>
                <textarea
                  id="claim-text"
                  rows={4}
                  value={textInput}
                  onChange={e => setTextInput(e.target.value)}
                  placeholder={t('form.placeholder_text')}
                  className="w-full rounded-xl bg-black/40 border border-border-glass px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
                  aria-label="Claim text input"
                />
              </div>
            )}

            {inputType === 'url' && (
              <div className="space-y-2">
                <label htmlFor="claim-url" className="block text-sm font-medium text-gray-300">
                  {t('form.label_url')}
                </label>
                <input
                  id="claim-url"
                  type="url"
                  value={urlInput}
                  onChange={e => setUrlInput(e.target.value)}
                  placeholder={t('form.placeholder_url')}
                  className="w-full rounded-xl bg-black/40 border border-border-glass px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
                  aria-label="URL to analyze"
                />
              </div>
            )}

            {inputType === 'image' && (
              <div className="space-y-2">
                <span className="block text-sm font-medium text-gray-300">{t('form.label_image')}</span>
                <div className="flex justify-center rounded-xl border-2 border-dashed border-border-glass bg-black/20 px-6 py-8 hover:border-brand-primary/40 transition-all cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="Upload image for analysis"
                  />
                  <div className="text-center space-y-2">
                    <UploadCloud className="mx-auto h-10 w-10 text-gray-400" />
                    <div className="text-sm text-gray-300">
                      <span className="font-semibold text-brand-secondary">{t('form.click_upload')}</span> {t('form.drag_drop')}
                    </div>
                    <p className="text-xs text-gray-500">{t('form.file_types')}</p>
                  </div>
                </div>
                {imagePreview && (
                  <div className="mt-4 relative rounded-lg border border-border-glass overflow-hidden h-40 w-full max-w-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} alt="Preview" className="object-cover w-full h-full" />
                  </div>
                )}
              </div>
            )}

            {error && (
              <p className="text-sm font-medium text-rose-400" role="alert">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primary hover:to-brand-secondary hover:opacity-90 shadow-lg shadow-brand-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  {t('form.btn_analyzing')}
                </>
              ) : (
                <>
                  <ShieldCheck className="h-5 w-5" />
                  {t('form.btn_verify')}
                  <ArrowRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>
        </GlassCard>

        {/* ── Quick Action Shortcut Links ──────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/compare"
            className="flex items-center gap-3 p-4 rounded-xl border border-border-glass bg-white/2 hover:bg-white/4 hover:border-brand-primary/40 transition-all group"
          >
            <div className="h-9 w-9 rounded-lg bg-brand-primary/15 border border-brand-primary/20 flex items-center justify-center shrink-0">
              <GitCompare className="h-4.5 w-4.5 text-brand-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-white group-hover:text-brand-primary transition-colors">{t('quick.compare_title')}</p>
              <p className="text-xs text-gray-500">{t('quick.compare_desc')}</p>
            </div>
          </Link>
          <Link
            href="/trending"
            className="flex items-center gap-3 p-4 rounded-xl border border-border-glass bg-white/2 hover:bg-white/4 hover:border-rose-500/40 transition-all group"
          >
            <div className="h-9 w-9 rounded-lg bg-rose-500/15 border border-rose-500/20 flex items-center justify-center shrink-0">
              <TrendingUp className="h-4.5 w-4.5 text-rose-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">{t('quick.trending_title')}</p>
              <p className="text-xs text-gray-500">{t('quick.trending_desc')}</p>
            </div>
          </Link>
        </div>

        {/* ── Example Use Cases ────────────────────────────────────────── */}
        <div>
          <span className="text-sm font-bold text-gray-400 uppercase tracking-wider block mb-3">{t('examples.heading')}</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                emoji: '🐋',
                title: t('examples.ex1_title'),
                subtitle: t('examples.ex1_sub'),
                type: 'text' as const,
                text: 'Giant whale barnacle-removal video shows a mechanical claw pulling off parasites.',
                label: 'risk',
                labelText: 'CGI Fake',
                labelColor: 'text-rose-400',
              },
              {
                emoji: '⚡',
                title: t('examples.ex2_title'),
                subtitle: t('examples.ex2_sub'),
                type: 'url' as const,
                text: 'https://www.reuters.com/fact-check/',
                label: 'unverified',
                labelText: 'Exaggerated',
                labelColor: 'text-amber-400',
              },
              {
                emoji: '🌑',
                title: t('examples.ex3_title'),
                subtitle: t('examples.ex3_sub'),
                type: 'text' as const,
                text: 'NASA warning: Three days of darkness is coming next month due to an unprecedented solar storm.',
                label: 'risk',
                labelText: 'Hoax',
                labelColor: 'text-rose-400',
              },
            ].map((ex, i) => (
              <button
                key={i}
                onClick={() => handleExampleClick(ex)}
                className="p-4 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 hover:border-brand-secondary/40 transition-all cursor-pointer text-left group"
              >
                <div className="text-2xl mb-2" role="img" aria-hidden="true">{ex.emoji}</div>
                <span className="text-white font-bold text-sm block leading-snug group-hover:text-brand-secondary transition-colors">{ex.title}</span>
                <span className="text-gray-500 text-xs block mt-1">{ex.subtitle}</span>
                <div className={`flex items-center gap-1 mt-3 text-[10px] font-extrabold uppercase ${ex.labelColor}`}>
                  <Flame className="h-3 w-3" />
                  {ex.labelText}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── MIL Pillars Strip ────────────────────────────────────────── */}
        <div className="pt-4 border-t border-border-glass">
          <p className="text-xs text-gray-500 text-center mb-4 font-medium uppercase tracking-wider">
            {t('pillars.title')}
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            {[
              { label: t('pillars.access'), icon: '🌐', color: 'text-brand-secondary' },
              { label: t('pillars.analyze'), icon: '🔬', color: 'text-brand-primary' },
              { label: t('pillars.reflect'), icon: '🪞', color: 'text-amber-400' },
              { label: t('pillars.create'), icon: '✍️', color: 'text-emerald-400' },
              { label: t('pillars.act'), icon: '📢', color: 'text-rose-400' },
            ].map(p => (
              <div key={p.label} className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                <span role="img" aria-hidden="true">{p.icon}</span>
                <span className={p.color}>{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <React.Suspense fallback={<div className="flex justify-center items-center py-20 text-gray-400">Loading...</div>}>
      <DashboardContent />
    </React.Suspense>
  );
}
