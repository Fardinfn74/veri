'use client';

import React, { useState } from 'react';
import { ArrowRight, FileText, Link2, GitCompare, ShieldCheck, AlertTriangle, HelpCircle, Globe } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { llmService, ClaimAnalysis } from '@/services/llm';
import { useLanguage } from '@/context/LanguageContext';

type InputType = 'text' | 'url';

interface SideState {
  input: string;
  inputType: InputType;
  loading: boolean;
  result: ClaimAnalysis | null;
  error: string | null;
}

const LABEL_META: Record<string, { title: string; color: string; badgeBg: string; icon: React.ReactNode }> = {
  verified:   { title: 'Verified', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5', badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', icon: <ShieldCheck className="h-5 w-5 text-emerald-400" /> },
  risk:       { title: 'High Risk', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5', badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30', icon: <AlertTriangle className="h-5 w-5 text-rose-400" /> },
  opinion:    { title: 'Opinion', color: 'text-purple-400 border-purple-500/20 bg-purple-500/5', badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30', icon: <Globe className="h-5 w-5 text-purple-400" /> },
  unverified: { title: 'Needs Verification', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5', badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30', icon: <HelpCircle className="h-5 w-5 text-amber-400" /> },
};

const DEFAULT_SIDE: SideState = {
  input: '',
  inputType: 'text',
  loading: false,
  result: null,
  error: null,
};

function ClaimInputPanel({
  label,
  side,
  onChange,
  onAnalyze,
}: {
  label: string;
  side: SideState;
  onChange: (updates: Partial<SideState>) => void;
  onAnalyze: () => void;
}) {
  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Label */}
      <div className="flex items-center gap-2">
        <div className="h-6 w-6 rounded-md bg-brand-primary/20 border border-brand-primary/30 flex items-center justify-center text-brand-primary text-xs font-bold">
          {label}
        </div>
        <span className="text-sm font-bold text-white">Claim {label}</span>
      </div>

      {/* Type Selector */}
      <div className="flex gap-1 p-1 bg-white/5 rounded-lg border border-border-glass">
        <button
          onClick={() => onChange({ inputType: 'text' })}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${
            side.inputType === 'text' ? 'bg-brand-primary text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <FileText className="h-3 w-3" /> Text
        </button>
        <button
          onClick={() => onChange({ inputType: 'url' })}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all ${
            side.inputType === 'url' ? 'bg-brand-primary text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Link2 className="h-3 w-3" /> URL
        </button>
      </div>

      {/* Input */}
      {side.inputType === 'text' ? (
        <textarea
          value={side.input}
          onChange={e => onChange({ input: e.target.value })}
          placeholder="Paste a claim, headline, or statement to analyze..."
          className="flex-1 w-full rounded-xl bg-black/40 border border-border-glass px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary resize-none min-h-[120px]"
          aria-label={`Claim ${label} text input`}
        />
      ) : (
        <input
          type="url"
          value={side.input}
          onChange={e => onChange({ input: e.target.value })}
          placeholder="https://www.reuters.com/fact-check/"
          className="w-full rounded-xl bg-black/40 border border-border-glass px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-brand-primary transition-all focus:ring-1 focus:ring-brand-primary"
          aria-label={`Claim ${label} URL input`}
        />
      )}

      {side.error && (
        <p className="text-xs text-rose-400 font-medium" role="alert">{side.error}</p>
      )}

      <button
        onClick={onAnalyze}
        disabled={side.loading || !side.input.trim()}
        className="w-full flex justify-center items-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        aria-busy={side.loading}
      >
        {side.loading ? (
          <><span className="animate-spin h-4 w-4 rounded-full border-2 border-white border-t-transparent" /> Analyzing...</>
        ) : (
          <><ShieldCheck className="h-4 w-4" /> Verify Claim {label}</>
        )}
      </button>

      {/* Result */}
      {side.result && (
        <div className={`rounded-xl border p-4 space-y-3 animate-fadeIn ${LABEL_META[side.result.trustLabel].color}`}>
          <div className="flex items-center gap-2">
            {LABEL_META[side.result.trustLabel].icon}
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${LABEL_META[side.result.trustLabel].badgeBg}`}>
                  {side.result.trustLabel}
                </span>
                <span className="text-white font-bold text-sm">{side.result.confidence}% confidence</span>
              </div>
            </div>
          </div>
          {/* Confidence Bar */}
          <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                side.result.confidence >= 80 ? 'bg-emerald-400' : side.result.confidence >= 50 ? 'bg-amber-400' : 'bg-rose-400'
              }`}
              style={{ width: `${side.result.confidence}%` }}
            />
          </div>
          <p className="text-xs leading-relaxed text-gray-300 font-medium line-clamp-4">
            {side.result.reasoning}
          </p>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  const { t } = useLanguage();
  const [sideA, setSideA] = useState<SideState>({ ...DEFAULT_SIDE });
  const [sideB, setSideB] = useState<SideState>({ ...DEFAULT_SIDE });

  const analyzeA = async () => {
    if (!sideA.input.trim()) return;
    setSideA(s => ({ ...s, loading: true, error: null }));
    try {
      const res = await llmService.analyzeClaim(sideA.input, sideA.inputType);
      setSideA(s => ({ ...s, loading: false, result: res }));
    } catch (e: any) {
      setSideA(s => ({ ...s, loading: false, error: e.message || 'Analysis failed.' }));
    }
  };

  const analyzeB = async () => {
    if (!sideB.input.trim()) return;
    setSideB(s => ({ ...s, loading: true, error: null }));
    try {
      const res = await llmService.analyzeClaim(sideB.input, sideB.inputType);
      setSideB(s => ({ ...s, loading: false, result: res }));
    } catch (e: any) {
      setSideB(s => ({ ...s, loading: false, error: e.message || 'Analysis failed.' }));
    }
  };

  const analyzeAll = async () => {
    await Promise.all([
      sideA.input.trim() ? analyzeA() : Promise.resolve(),
      sideB.input.trim() ? analyzeB() : Promise.resolve(),
    ]);
  };

  // Determine winner
  const winner = sideA.result && sideB.result
    ? sideA.result.trustLabel === 'verified' && sideB.result.trustLabel !== 'verified'
      ? 'A'
      : sideB.result.trustLabel === 'verified' && sideA.result.trustLabel !== 'verified'
      ? 'B'
      : sideA.result.confidence > sideB.result.confidence
      ? 'A'
      : sideB.result.confidence > sideA.result.confidence
      ? 'B'
      : 'tie'
    : null;

  const examplePairs = [
    { a: 'NASA warns of "three days of darkness" due to solar storm next month.', b: 'NASA tracks solar activity through NOAA and publishes all data publicly.' },
    { a: 'Drinking bleach in small doses can cure COVID-19.', b: 'COVID-19 vaccines have been reviewed by FDA, WHO, and peer-reviewed studies.' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-bold uppercase tracking-wider mb-4">
          <GitCompare className="h-3.5 w-3.5" /> Side-by-Side Comparison
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          {t('compare.title')}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-gray-400">
          {t('compare.subtitle')}
        </p>
      </div>

      {/* Quick Examples */}
      <div className="mb-8">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Try these comparison pairs:</p>
        <div className="flex flex-wrap gap-3">
          {examplePairs.map((pair, i) => (
            <button
              key={i}
              onClick={() => {
                setSideA({ ...DEFAULT_SIDE, input: pair.a });
                setSideB({ ...DEFAULT_SIDE, input: pair.b });
              }}
              className="text-xs px-3 py-2 rounded-lg border border-border-glass bg-white/3 text-gray-300 hover:text-white hover:border-brand-secondary/40 transition-all text-left max-w-xs"
            >
              <span className="font-bold text-brand-primary">{t('compare.claim_a')}:</span> {pair.a.substring(0, 35)}… <span className="font-bold text-brand-secondary">vs {t('compare.claim_b')}:</span> {pair.b.substring(0, 35)}…
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <GlassCard className="border-brand-primary/20">
          <ClaimInputPanel
            label={t('compare.claim_a')}
            side={sideA}
            onChange={updates => setSideA(s => ({ ...s, ...updates }))}
            onAnalyze={analyzeA}
          />
        </GlassCard>

        {/* VS Divider — centered between the two cards */}
        <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center z-10 pointer-events-none">
          <div className="h-10 w-10 rounded-full bg-[#030712] border border-border-glass flex items-center justify-center text-gray-400 shadow-lg">
            <GitCompare className="h-5 w-5" />
          </div>
        </div>

        <GlassCard className="border-brand-secondary/20">
          <ClaimInputPanel
            label={t('compare.claim_b')}
            side={sideB}
            onChange={updates => setSideB(s => ({ ...s, ...updates }))}
            onAnalyze={() => analyzeB()}
          />
        </GlassCard>
      </div>

      {/* Analyze Both Button */}
      {(sideA.input.trim() || sideB.input.trim()) && (
        <div className="flex justify-center mb-8">
          <button
            onClick={analyzeAll}
            disabled={sideA.loading || sideB.loading}
            className="flex items-center gap-2 py-3 px-8 rounded-xl font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-brand-primary/20"
          >
            <GitCompare className="h-5 w-5" />
            {t('compare.btn_both')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Verdict Banner */}
      {winner && (
        <GlassCard className={`text-center animate-fadeIn ${winner === 'tie' ? 'border-brand-primary/20' : 'border-emerald-500/20'}`}>
          <div className="space-y-2">
            {winner === 'tie' ? (
              <>
                <p className="text-2xl font-extrabold text-white">⚖️ It's a Draw</p>
                <p className="text-sm text-gray-400">Both claims have similar credibility scores. Look at the sources for each to decide.</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-extrabold text-white">
                  🏆 Claim {winner} is More Credible
                </p>
                <p className="text-sm text-gray-400">
                  Claim {winner} scored {winner === 'A' ? sideA.result?.confidence : sideB.result?.confidence}% confidence 
                  vs {winner === 'A' ? sideB.result?.confidence : sideA.result?.confidence}% for Claim {winner === 'A' ? 'B' : 'A'}.
                </p>
              </>
            )}
            <p className="text-xs text-gray-500 mt-2">Veri verdict is probabilistic — always check primary sources.</p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
