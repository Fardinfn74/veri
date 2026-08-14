'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, CheckCircle, AlertTriangle, HelpCircle, ExternalLink,
  Copy, Check, Share2, Info, ShieldCheck, Globe, Search,
  ArrowRight, BookOpen, MessageSquare
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService, TrustCheck } from '@/services/db';
import { SkeletonReportCard } from '@/components/SkeletonCard';
import { useLanguage } from '@/context/LanguageContext';

// ─── Label metadata (now accepts t function) ──────────────────────────────────
const getLabelInfo = (label: string, t: (k: string, f?: string) => string) => {
  switch (label) {
    case 'verified':
      return {
        title: t('label.verified', 'Sourced & Verified'),
        desc: t('label.verified_desc', 'This claim is supported by credible primary sources and matches official records. Safe to share.'),
        color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5',
        badgeBg: 'bg-emerald-500/25 text-emerald-300 border-emerald-500/30',
        glowClass: 'label-glow-verified',
        icon: <ShieldCheck className="h-8 w-8 text-emerald-400" />,
      };
    case 'risk':
      return {
        title: t('label.risk', 'High Risk / Misleading'),
        desc: t('label.risk_desc', 'This claim contains structural falsehoods, AI-generated deepfakes, or CGI elements meant to deceive.'),
        color: 'text-rose-400 border-rose-500/20 bg-rose-500/5',
        badgeBg: 'bg-rose-500/25 text-rose-300 border-rose-500/30',
        glowClass: 'label-glow-risk',
        icon: <AlertTriangle className="h-8 w-8 text-rose-400" />,
      };
    case 'opinion':
      return {
        title: t('label.opinion', 'Opinion / Satire'),
        desc: t('label.opinion_desc', 'This content is editorialized, subjective, or satirical. It does not present direct factual reporting.'),
        color: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
        badgeBg: 'bg-purple-500/25 text-purple-300 border-purple-500/30',
        glowClass: 'label-glow-opinion',
        icon: <Globe className="h-8 w-8 text-purple-400" />,
      };
    default:
      return {
        title: t('label.unverified', 'Needs Verification'),
        desc: t('label.unverified_desc', 'Evidence is thin, unconfirmed, or actively developing. Proceed with caution and do not share as factual yet.'),
        color: 'text-amber-400 border-amber-500/20 bg-amber-500/5',
        badgeBg: 'bg-amber-500/25 text-amber-300 border-amber-500/30',
        glowClass: 'label-glow-unverified',
        icon: <HelpCircle className="h-8 w-8 text-amber-400" />,
      };
  }
};

// ─── Quick-action fact-checker links ─────────────────────────────────────────
function QuickActions({ claim, t }: { claim: string; t: (k: string, f?: string) => string }) {
  const encoded = encodeURIComponent(claim.substring(0, 100));
  const actions = [
    { name: 'Snopes', icon: '🔍', url: `https://www.snopes.com/?s=${encoded}`, color: 'hover:border-blue-500/40 hover:text-blue-400' },
    { name: 'Reuters', icon: '📰', url: `https://www.reuters.com/fact-check/?q=${encoded}`, color: 'hover:border-orange-500/40 hover:text-orange-400' },
    { name: 'PolitiFact', icon: '⚖️', url: `https://www.politifact.com/search/?q=${encoded}`, color: 'hover:border-emerald-500/40 hover:text-emerald-400' },
    { name: 'Google Scholar', icon: '📚', url: `https://scholar.google.com/scholar?q=${encoded}`, color: 'hover:border-brand-primary/40 hover:text-brand-primary' },
    { name: 'AP Fact Check', icon: '✅', url: `https://apnews.com/hub/ap-fact-check?q=${encoded}`, color: 'hover:border-brand-secondary/40 hover:text-brand-secondary' },
    { name: 'Full Web Search', icon: '🌐', url: `https://www.google.com/search?q=fact+check+${encoded}`, color: 'hover:border-white/30 hover:text-white' },
  ];

  return (
    <GlassCard className="border-brand-secondary/20">
      <div className="flex items-center gap-2 mb-4 border-b border-brand-secondary/20 pb-3">
        <Search className="h-5 w-5 text-brand-secondary" />
        <h3 className="text-base font-bold text-white">{t('report.quick_search')}</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4 font-medium">{t('report.quick_desc')}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {actions.map((action) => (
          <a
            key={action.name}
            href={action.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 p-3 rounded-xl border border-border-glass bg-white/3 text-gray-400 text-xs font-bold transition-all group ${action.color}`}
            aria-label={`Search ${action.name} for this claim`}
          >
            <span className="text-base" role="img" aria-hidden="true">{action.icon}</span>
            <span>{action.name}</span>
            <ExternalLink className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        ))}
      </div>
    </GlassCard>
  );
}

export default function ReportDetails() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const id = params.id as string;

  // SSR-safe: always null on first render; useEffect loads the real data after mount.
  const [check, setCheck] = useState<TrustCheck | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const loadCheck = async () => {
      if (id) {
        const item = await dbService.getCheckById(id);
        if (item) setCheck(item);
      }
      setLoading(false);
    };
    loadCheck();
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!check) return;
    const shareText = `I just fact-checked "${check.inputContent.substring(0, 80)}" on Veri. Verdict: ${check.trustLabel.toUpperCase()} (${check.confidence}% confidence). Check it yourself:`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Veri Trust Report: ${check.trustLabel}`,
          text: shareText,
          url: window.location.href,
        });
      } else {
        navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonReportCard />
      </div>
    );
  }

  if (!check) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-center px-4">
        <AlertTriangle className="h-16 w-16 text-rose-500" />
        <h2 className="text-2xl font-bold text-white">Trust Report Not Found</h2>
        <p className="text-gray-400 max-w-md">The report ID you are looking for does not exist or has expired.</p>
        <Link href="/" className="mt-2 py-2 px-5 rounded-xl bg-brand-primary text-white font-bold hover:opacity-90 transition-all">
          Back to Copilot
        </Link>
      </div>
    );
  }

  const labelMeta = getLabelInfo(check.trustLabel, t);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back navigation */}
      <button
        onClick={() => router.push('/')}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 group transition-all text-sm font-semibold"
        aria-label="Back to Copilot dashboard"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        {t('report.back')}
      </button>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left 2 Columns: Report Core */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Block */}
          <GlassCard className="border-border-glass relative overflow-hidden">
            <span className="text-2xs text-gray-400 font-bold uppercase tracking-widest block mb-2">{t('report.claim_analyzed')}</span>
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              {check.inputType === 'url' ? (
                <a href={check.inputContent} target="_blank" rel="noopener noreferrer" className="hover:text-brand-secondary inline-flex items-center gap-1.5 break-all">
                  {check.inputContent}
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              ) : (
                `"${check.inputContent}"`
              )}
            </h1>
            <div className="flex items-center gap-2 mt-4 text-xs text-gray-400">
              <span className="capitalize">{t('report.type')}: {check.inputType}</span>
              <span>•</span>
              <span>{t('report.checked_on')} {new Date(check.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
          </GlassCard>

          {/* Verdict Banner with Confidence Meter */}
          <div className={`rounded-2xl border p-6 flex flex-col items-start sm:items-stretch gap-4 ${labelMeta.color} ${labelMeta.glowClass}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
              <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 shrink-0">
                {labelMeta.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wide border ${labelMeta.badgeBg}`}>
                    {check.trustLabel}
                  </span>
                  <h2 className="text-xl font-extrabold text-white">{labelMeta.title}</h2>
                </div>
                <p className="mt-1 text-sm text-gray-300 font-medium leading-relaxed">{labelMeta.desc}</p>
              </div>
              {/* Confidence Meter */}
              {check.confidence !== undefined && (
                <div className="shrink-0 flex flex-col items-center sm:items-end w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">{t('report.confidence')}</span>
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-black text-white leading-none">{check.confidence}</span>
                    <span className="text-sm font-bold text-gray-400 mb-0.5">%</span>
                  </div>
                  <div className="h-1.5 w-full sm:w-24 bg-black/40 rounded-full mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        check.confidence >= 80 ? 'bg-emerald-400' : check.confidence >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                      }`}
                      style={{ width: `${check.confidence}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Detailed Reasoning */}
          <GlassCard>
            <div className="flex items-center gap-2 mb-4 border-b border-border-glass pb-3">
              <Info className="h-5 w-5 text-brand-secondary" />
              <h3 className="text-lg font-bold text-white">{t('report.reasoning')}</h3>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line font-medium">
              {check.reasoning}
            </p>
          </GlassCard>

          {/* Perspective Panel */}
          {check.perspectivePanel && check.perspectivePanel.length > 0 && (
            <GlassCard className="border-brand-primary/20">
              <div className="flex items-center gap-2 mb-4 border-b border-brand-primary/20 pb-3">
                <Globe className="h-5 w-5 text-brand-primary" />
                <h3 className="text-lg font-bold text-white">{t('report.perspective')}</h3>
              </div>
              <p className="text-xs text-gray-400 font-medium mb-4">
                {t('report.perspective_desc')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {check.perspectivePanel.map((panel, i) => (
                  <div key={i} className="bg-black/30 p-4 rounded-xl border border-white/5">
                    <span className="text-xs font-bold text-brand-primary uppercase tracking-wide">{panel.region}</span>
                    <p className="text-sm text-gray-300 mt-2 font-medium leading-relaxed">{panel.summary}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Sources */}
          <GlassCard>
            <div className="flex items-center gap-2 mb-4 border-b border-border-glass pb-3">
              <ExternalLink className="h-5 w-5 text-brand-secondary" />
              <h3 className="text-lg font-bold text-white">{t('report.sources')}</h3>
            </div>
            {check.sources.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-6">{t('report.no_sources')}</p>
            ) : (
              <div className="space-y-3">
                {check.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex justify-between items-center p-4 rounded-xl bg-white/3 hover:bg-white/5 border border-border-glass hover:border-brand-secondary/30 transition-all group"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-brand-secondary uppercase">{src.publisher}</span>
                      <h4 className="text-sm font-semibold text-white group-hover:text-brand-secondary transition-all line-clamp-1">
                        {src.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      {src.label && (
                        <span className="text-2xs font-extrabold px-2 py-0.5 rounded-md border border-white/10 bg-white/5 text-gray-400 capitalize">
                          {src.label}
                        </span>
                      )}
                      <ExternalLink className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Quick Actions — NEW */}
          <QuickActions claim={check.inputContent} t={t} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Reflect Block */}
          <GlassCard className="border-brand-primary/20 bg-brand-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle className="h-5 w-5 text-brand-primary" />
              <h3 className="text-lg font-bold text-white">{t('report.reflect')}</h3>
            </div>
            <p className="text-xs text-gray-400 font-medium mb-4">
              {t('report.reflect_desc')}
            </p>
            <div className="space-y-4">
              {check.reflectQuestions.map((q, i) => (
                <div key={i} className="flex gap-3 items-start bg-black/30 p-3 rounded-xl border border-border-glass">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-primary/20 text-brand-primary font-bold text-xs">
                    {i + 1}
                  </span>
                  <p className="text-xs text-gray-300 leading-relaxed font-semibold">{q}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Share Badge Card */}
          <GlassCard className="text-center border-brand-secondary/20 relative overflow-hidden flex flex-col items-center">
            <div className="w-full bg-gradient-to-br from-brand-primary/30 to-brand-secondary/30 rounded-xl p-6 border border-white/10 flex flex-col items-center mb-6">
              <div className="h-14 w-14 rounded-full bg-[#030712] border-2 border-brand-secondary flex items-center justify-center mb-3 shadow-lg">
                <ShieldCheck className={`h-8 w-8 ${check.trustLabel === 'verified' ? 'text-emerald-400' : 'text-brand-secondary'}`} />
              </div>
              <span className="text-2xs text-gray-400 font-bold uppercase tracking-wider">{t('report.checked_with')}</span>
              <h4 className="text-sm font-extrabold text-white mt-1 uppercase tracking-wide">
                {check.trustLabel === 'verified' ? t('report.verified_source') : t('report.checked_for_bias')}
              </h4>
              <div className="mt-3.5 bg-black/60 border border-white/5 px-3 py-1 rounded-full text-xs text-gray-300 font-medium">
                {t('report.report_id')}: #{check.id}
              </div>
            </div>

            <div className="w-full space-y-3">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 text-sm font-bold text-white transition-all"
                aria-label="Copy report link to clipboard"
              >
                {copied ? (
                  <><Check className="h-4 w-4 text-emerald-400" /> {t('report.copied')}</>
                ) : (
                  <><Copy className="h-4 w-4" /> {t('report.copy_link')}</>
                )}
              </button>

              <button
                onClick={handleShare}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 transition-all shadow-md shadow-brand-primary/10"
                aria-label="Share this trust report"
              >
                <Share2 className="h-4 w-4" />
                {shared ? t('report.shared') : t('report.share')}
              </button>
            </div>
          </GlassCard>

          {/* Related CTAs */}
          <div className="space-y-3">
            <Link
              href="/training"
              className="flex items-center justify-between p-3.5 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 hover:border-brand-primary/30 transition-all group"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-gray-300 group-hover:text-white transition-colors">
                <BookOpen className="h-4.5 w-4.5 text-brand-primary" />
                {t('report.train_cta')}
              </div>
              <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-brand-primary transition-colors" />
            </Link>
            <Link
              href="/villains"
              className="flex items-center justify-between p-3.5 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 hover:border-brand-accent/30 transition-all group"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-gray-300 group-hover:text-white transition-colors">
                <MessageSquare className="h-4.5 w-4.5 text-brand-accent" />
                {t('report.villains_cta')}
              </div>
              <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-brand-accent transition-colors" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
