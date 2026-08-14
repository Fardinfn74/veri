'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/GlassCard';
import {
  ShieldCheck, CheckCircle, AlertTriangle, HelpCircle, Globe,
  ExternalLink, Loader2, Copy, Check, BookOpen, Download,
  FileText, Lightbulb
} from 'lucide-react';
import { llmService, CreatorAnalysis, SentenceAnalysis } from '@/services/llm';
import { useLanguage } from '@/context/LanguageContext';

const LABEL_STYLES: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  verified:   { bg: 'bg-emerald-500/12', border: 'border-emerald-500/40', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  risk:       { bg: 'bg-rose-500/12', border: 'border-rose-500/40', text: 'text-rose-400', dot: 'bg-rose-400' },
  opinion:    { bg: 'bg-purple-500/12', border: 'border-purple-500/40', text: 'text-purple-400', dot: 'bg-purple-400' },
  unverified: { bg: 'bg-amber-500/12', border: 'border-amber-500/40', text: 'text-amber-400', dot: 'bg-amber-400' },
  neutral:    { bg: '', border: '', text: 'text-gray-400', dot: 'bg-gray-600' },
};

const LABEL_ICONS: Record<string, React.ReactNode> = {
  verified:   <ShieldCheck className="h-3 w-3" />,
  risk:       <AlertTriangle className="h-3 w-3" />,
  opinion:    <Globe className="h-3 w-3" />,
  unverified: <HelpCircle className="h-3 w-3" />,
  neutral:    <FileText className="h-3 w-3" />,
};

const SAMPLE_SCRIPTS = [
  {
    label: '🧪 Multi-claim script (try this)',
    text: `Scientists have discovered that drinking alkaline water cures cancer in 90% of patients. According to Harvard researchers, our modern diet causes 80% of all disease. I personally believe that meditation is the most powerful healing tool available. The government doesn't want you to know this secret remedy. Studies show that exercise reduces heart disease risk by 35%.`,
  },
  {
    label: '📱 Social media post',
    text: `SHOCKING: New study proves that 5G towers are causing mysterious health effects in birds. The WHO has confirmed this but major media won't report it. Share this before it gets deleted! I think we should all demand answers from our local government.`,
  },
];

function SentenceHighlight({ sentence }: { sentence: SentenceAnalysis }) {
  const [showNote, setShowNote] = useState(false);
  const style = LABEL_STYLES[sentence.label] || LABEL_STYLES.neutral;

  return (
    <span className="relative inline">
      <button
        className={`inline cursor-pointer rounded px-0.5 transition-all hover:ring-1 hover:ring-white/20 ${
          sentence.label !== 'neutral' ? `${style.bg} border-b-2 ${style.border}` : ''
        }`}
        onClick={() => setShowNote(!showNote)}
        aria-label={`${sentence.label} sentence — click for details`}
      >
        {sentence.text}
      </button>{' '}
      {showNote && sentence.label !== 'neutral' && (
        <span className={`inline-flex items-start gap-2 ml-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${style.bg} ${style.border} ${style.text} animate-fadeIn`}>
          <span className="shrink-0 mt-0.5">{LABEL_ICONS[sentence.label]}</span>
          <span className="leading-relaxed">
            {sentence.note}
            {sentence.suggestedSource && (
              <a
                href={sentence.suggestedSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1.5 underline underline-offset-2 opacity-80 hover:opacity-100"
                onClick={e => e.stopPropagation()}
              >
                Add source ↗
              </a>
            )}
          </span>
        </span>
      )}
    </span>
  );
}

export default function CreatorMode() {
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CreatorAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedCitation, setCopiedCitation] = useState<string | null>(null);
  const { language } = useLanguage();

  const handlePreCheck = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const res = await llmService.analyzeContentForCreator(content, language);
      setResult(res);
    } catch (e: any) {
      setError(e.message || 'Analysis failed. Please try again.');
    }
    setIsAnalyzing(false);
  };

  const handleCopyCitation = (url: string, title: string) => {
    const citation = `[Source: ${title}](${url})`;
    navigator.clipboard.writeText(citation);
    setCopiedCitation(url);
    setTimeout(() => setCopiedCitation(null), 2000);
  };

  const overallStyle = result ? (LABEL_STYLES[result.overallLabel] || LABEL_STYLES.neutral) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-bold uppercase tracking-wider mb-4">
          <ShieldCheck className="h-3.5 w-3.5" /> Creator Pre-Flight Check
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Verify Before You Publish
        </h1>
        <p className="mt-3 text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
          Paste your caption, tweet, script, or article draft. Veri highlights every claim sentence-by-sentence and suggests authoritative sources.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-5">
        <span className="text-xs text-gray-500 font-medium mr-1">Highlights:</span>
        {Object.entries(LABEL_STYLES).filter(([k]) => k !== 'neutral').map(([label, style]) => (
          <span key={label} className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${style.bg} ${style.border} ${style.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {label}
          </span>
        ))}
        <span className="text-[10px] text-gray-600 font-medium ml-1">Click highlighted text for details</span>
      </div>

      {/* Editor */}
      <GlassCard className="mb-6">
        <label htmlFor="creator-content" className="block text-sm font-bold text-white mb-3">
          Your Draft Content
        </label>

        {/* Sample Script Shortcuts */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {SAMPLE_SCRIPTS.map((s, i) => (
            <button
              key={i}
              onClick={() => setContent(s.text)}
              className="text-[10px] px-2.5 py-1 rounded-md border border-border-glass bg-white/3 text-gray-400 hover:text-white hover:border-brand-secondary/40 transition-all"
            >
              {s.label}
            </button>
          ))}
        </div>

        <textarea
          id="creator-content"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Paste your script, tweet, or article draft here. The more content, the more detailed the analysis..."
          className="w-full h-44 bg-black/50 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 resize-none text-sm leading-relaxed"
          aria-label="Draft content to analyze"
        />

        <div className="flex items-center justify-between mt-4 gap-4">
          <div className="text-xs text-gray-500">
            {content.split(/\s+/).filter(Boolean).length} words • {content.split(/[.!?]+/).filter(s => s.trim().length > 3).length} sentences
          </div>
          <button
            onClick={handlePreCheck}
            disabled={isAnalyzing || !content.trim()}
            className="flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold py-2.5 px-6 rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-primary/20"
            aria-busy={isAnalyzing}
          >
            {isAnalyzing ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Checking Every Claim...</>
            ) : (
              <><ShieldCheck className="h-4 w-4" /> Run Pre-Check</>
            )}
          </button>
        </div>

        {error && (
          <p className="mt-3 text-sm text-rose-400 font-medium" role="alert">{error}</p>
        )}
      </GlassCard>

      {/* Results */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Overall Verdict */}
          <div className={`rounded-2xl border p-5 ${overallStyle?.bg} ${overallStyle?.border}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${overallStyle?.bg} ${overallStyle?.border} ${overallStyle?.text}`}>
                    {result.overallLabel}
                  </span>
                  <span className="text-white font-bold text-base">Overall Assessment</span>
                </div>
                <p className="text-sm text-gray-300 mt-1 font-medium">{result.summary}</p>
              </div>
              <div className="text-center shrink-0">
                <div className="text-3xl font-black text-white">{result.overallConfidence}<span className="text-lg text-gray-400">%</span></div>
                <div className="text-xs text-gray-400 font-bold uppercase">Confidence</div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/10">
              <div className="text-center">
                <div className="text-xl font-extrabold text-rose-400">{result.riskCount}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">Risk Flags</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-extrabold text-emerald-400">{result.verifiedCount}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">Well Sourced</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-extrabold text-white">{result.sentences.length}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase">Sentences</div>
              </div>
            </div>
          </div>

          {/* Sentence-by-Sentence Annotation */}
          <GlassCard>
            <div className="flex items-center gap-2 mb-4 border-b border-border-glass pb-3">
              <Lightbulb className="h-5 w-5 text-brand-secondary" />
              <h3 className="text-base font-bold text-white">Sentence-Level Analysis</h3>
              <span className="text-xs text-gray-500 ml-1">Click any highlighted sentence for details</span>
            </div>

            <div className="text-sm text-gray-200 leading-[2.2rem] font-medium">
              {result.sentences.map((sentence, i) => (
                <SentenceHighlight key={i} sentence={sentence} />
              ))}
            </div>
          </GlassCard>

          {/* Citation Suggestions */}
          {result.sentences.some(s => s.suggestedSource) && (
            <GlassCard className="border-brand-primary/20">
              <div className="flex items-center gap-2 mb-4 border-b border-brand-primary/20 pb-3">
                <ExternalLink className="h-5 w-5 text-brand-primary" />
                <h3 className="text-base font-bold text-white">Suggested Citations</h3>
                <span className="text-xs text-gray-500 ml-1">Add these sources to your content</span>
              </div>
              <div className="space-y-3">
                {result.sentences
                  .filter(s => s.suggestedSource)
                  .map((s, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/3 border border-border-glass">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs text-gray-400 font-medium truncate italic">"{s.text.substring(0, 60)}..."</p>
                        <a
                          href={s.suggestedSource!.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-bold text-brand-secondary hover:text-brand-primary transition-colors flex items-center gap-1"
                        >
                          {s.suggestedSource!.title}
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </div>
                      <button
                        onClick={() => handleCopyCitation(s.suggestedSource!.url, s.suggestedSource!.title)}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-glass bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition-all"
                        aria-label="Copy citation"
                      >
                        {copiedCitation === s.suggestedSource!.url ? (
                          <><Check className="h-3.5 w-3.5 text-emerald-400" /> Copied!</>
                        ) : (
                          <><Copy className="h-3.5 w-3.5" /> Copy Citation</>
                        )}
                      </button>
                    </div>
                  ))
                }
              </div>
            </GlassCard>
          )}

          {/* Action Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.riskCount === 0 ? (
              <GlassCard className="border-emerald-500/20 bg-emerald-500/5 text-center">
                <ShieldCheck className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <h4 className="text-emerald-400 font-extrabold text-base mb-1">Ready to Publish! ✓</h4>
                <p className="text-xs text-gray-400">No high-risk claims detected. Your content meets Veri's trustworthiness standard.</p>
                <button
                  onClick={() => {
                    const badge = `✓ Verified by VERI — ${new Date().toLocaleDateString()}`;
                    navigator.clipboard.writeText(badge);
                  }}
                  className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Copy Verified Badge Text
                </button>
              </GlassCard>
            ) : (
              <GlassCard className="border-rose-500/20 bg-rose-500/5">
                <AlertTriangle className="h-6 w-6 text-rose-400 mb-2" />
                <h4 className="text-rose-400 font-extrabold text-sm mb-2">Fix Before Publishing</h4>
                <ul className="space-y-1.5 text-xs text-gray-300">
                  <li className="flex items-start gap-2"><span className="text-rose-400 mt-0.5">•</span> Add primary sources to unsupported claims</li>
                  <li className="flex items-start gap-2"><span className="text-rose-400 mt-0.5">•</span> Replace sensational language with factual phrasing</li>
                  <li className="flex items-start gap-2"><span className="text-rose-400 mt-0.5">•</span> Mark opinion statements clearly as personal views</li>
                </ul>
              </GlassCard>
            )}

            <GlassCard className="border-brand-primary/20 bg-brand-primary/5 text-center">
              <BookOpen className="h-6 w-6 text-brand-primary mx-auto mb-2" />
              <h4 className="text-base font-extrabold text-white mb-1">Learn More</h4>
              <p className="text-xs text-gray-400 mb-3">Training Mode teaches you to spot these patterns before you write them.</p>
              <a
                href="/training"
                className="text-xs font-bold text-brand-primary hover:text-brand-secondary transition-colors flex items-center justify-center gap-1"
              >
                Go to Training Mode →
              </a>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
