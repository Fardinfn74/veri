'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert, Eye, Scissors, Megaphone, Star,
  BookOpen, ArrowRight, ChevronDown, ChevronUp,
  AlertTriangle, Lightbulb, Target
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { useLanguage } from '@/context/LanguageContext';

interface Villain {
  id: string;
  name: 'Manipulator' | 'Thief' | 'Agitator' | 'Bully';
  tagline: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgGlow: string;
  border: string;
  tactics: string[];
  redFlags: string[];
  realWorldExample: string;
  exampleSource: string;
  defenseStrategy: string;
  quizCategory: string;
}

const VILLAINS: Villain[] = [
  {
    id: 'manipulator',
    name: 'Manipulator',
    tagline: 'The Reality Faker',
    description: 'The Manipulator alters images, videos, audio, or context to present fabricated content as real. They use advanced CGI, deepfakes, AI-generated media, or doctored screenshots to make fiction look like fact — generating viral engagement at the cost of truth.',
    icon: <Eye className="h-8 w-8" />,
    color: 'text-rose-400',
    bgGlow: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    tactics: [
      'AI-generated or CGI videos presented as real wildlife footage',
      'Deepfake video and audio of public figures',
      'Doctored screenshots of news articles or official announcements',
      'Out-of-context images labelled with false captions',
      'Synthetic images from AI generators presented as photos',
    ],
    redFlags: [
      'Video motion looks unnaturally smooth or "too perfect"',
      'No original source link or publication name',
      'Viral account with no real-world credibility',
      'Reverse image search shows a different origin',
      'Lighting and shadows don\'t match physics',
    ],
    realWorldExample: 'A viral video claimed to show a giant mechanical claw removing barnacles from a blue whale. While barnacles on whales are real, the footage was high-quality CGI animation, designed for engagement and monetization.',
    exampleSource: 'DW Akademie Mentoring Session Case Study',
    defenseStrategy: 'Use reverse image search (TinEye, Google Lens). Check for original publication. Look for inconsistencies in lighting, motion, and sound.',
    quizCategory: 'Manipulator',
  },
  {
    id: 'thief',
    name: 'Thief',
    tagline: 'The Credential Burglar',
    description: 'The Thief steals the credibility of legitimate institutions — using official logos, forged letterheads, impersonated accounts, or fabricated quotes to make false claims look authoritative. They borrow trust they haven\'t earned.',
    icon: <Scissors className="h-8 w-8" />,
    color: 'text-amber-400',
    bgGlow: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    tactics: [
      'Fake NASA, WHO, or government "bulletins" with stolen logos',
      'Impersonating verified accounts with similar usernames (@NASA vs @NASA_Official)',
      'Forged medical journals or "peer-reviewed studies"',
      'Fabricated celebrity quotes on social media',
      'Cloning legitimate news websites with slightly altered URLs',
    ],
    redFlags: [
      'Message only circulates on WhatsApp, not on official channels',
      'Logo or formatting looks slightly off',
      'Link goes to a domain like nasa-official.net (not .gov)',
      'The official organization has already denied the claim',
      'Announcement is not listed on the organization\'s website',
    ],
    realWorldExample: 'WhatsApp messages with an official-looking "NASA bulletin" warned of "Three Days of Darkness" from a solar storm. NASA has no such bulletin — the graphic was fabricated using NASA branding.',
    exampleSource: 'Space Weather Hoaxes Archive',
    defenseStrategy: 'Always verify by going directly to the official website. Check the URL carefully. Search for official denial or confirmation.',
    quizCategory: 'Thief',
  },
  {
    id: 'agitator',
    name: 'Agitator',
    tagline: 'The Panic Merchant',
    description: 'The Agitator takes real, small incidents and exaggerates them into national crises or existential threats. They weaponize fear, outrage, and tribal identity to maximize emotional impact and accelerate sharing before anyone fact-checks.',
    icon: <Megaphone className="h-8 w-8" />,
    color: 'text-orange-400',
    bgGlow: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    tactics: [
      'Describing a minor local power outage as a "national grid collapse"',
      'Turning a single crime into evidence of a "crime wave"',
      'Using emotional superlatives: "CATASTROPHIC", "TOTAL FAILURE", "END OF"',
      'Cherry-picking extreme data points to suggest systemic collapse',
      'Tying unrelated events together to build a conspiracy narrative',
    ],
    redFlags: [
      'Language uses ALL CAPS, multiple exclamation marks, or apocalyptic framing',
      'The claim is about a crisis but no official agency has confirmed it',
      'The "evidence" is someone\'s TikTok video, not news reports',
      'Sharing generates outrage and urgency: "warn everyone!"',
      'Official sources describe the same event much more calmly',
    ],
    realWorldExample: 'A localized 10-minute power grid frequency dip in the Iberian Peninsula was amplified by Agitators into viral claims of a "complete national blackout" affecting Spain and Portugal.',
    exampleSource: 'Spain/Portugal Grid Incident Case Study',
    defenseStrategy: 'Compare to official grid operator / government statements. Look for the same story on Reuters, AP, or BBC without the dramatic framing.',
    quizCategory: 'Agitator',
  },
  {
    id: 'bully',
    name: 'Bully',
    tagline: 'The Truth Silencer',
    description: 'The Bully uses intimidation, personal attacks, and coordinated harassment to silence journalists, fact-checkers, and truth-tellers. They don\'t win arguments — they exhaust their opponents. Their weapon is not evidence but volume and fear.',
    icon: <ShieldAlert className="h-8 w-8" />,
    color: 'text-purple-400',
    bgGlow: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    tactics: [
      'Mass coordinated reporting to get fact-checkers\' accounts removed',
      'Doxxing and personal threats to journalists',
      '"Flooding the zone" — publishing so much false content that correction is impossible',
      'Attacking the credibility of the fact-checker instead of addressing the facts',
      'Organized pile-ons to exhaust and intimidate critics',
    ],
    redFlags: [
      'Critics of the claim are personally attacked rather than the claim being addressed',
      'Accounts commenting with identical messaging (bot coordination)',
      'The topic\'s fact-checkers are suddenly receiving mass harassment',
      'Source deflects every question with "who are YOU to question this?"',
      'The narrative discourages verification: "don\'t trust the mainstream media"',
    ],
    realWorldExample: 'Journalists reporting on coordinated disinformation campaigns regularly face coordinated harassment including mass report-brigading, doxxing, and fabricated screenshots to discredit their reporting.',
    exampleSource: 'DW Akademie Press Freedom Report 2025',
    defenseStrategy: 'Focus on the claim, not the claimant. Document harassment. Report to platform trust and safety teams. Check if fact-checkers are specifically being targeted.',
    quizCategory: 'Bully',
  },
];

function VillainCard({ villain }: { villain: Villain }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <GlassCard className={`border ${villain.border} relative overflow-hidden`}>
      {/* Ambient glow */}
      <div className={`absolute top-0 right-0 -mr-20 -mt-20 h-48 w-48 rounded-full ${villain.bgGlow} blur-3xl pointer-events-none`} />

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`p-3.5 rounded-xl ${villain.bgGlow} border ${villain.border} ${villain.color}`}>
            {villain.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold ${villain.color}`}>{villain.name}</h2>
              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Archetype
              </span>
            </div>
            <p className="text-sm text-gray-400 font-medium mt-0.5">{villain.tagline}</p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2 rounded-lg border border-border-glass text-gray-400 hover:text-white hover:bg-white/5 transition-all shrink-0"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${villain.name} details`}
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-300 leading-relaxed mt-4 font-medium">
        {villain.description}
      </p>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-5 space-y-5 border-t border-border-glass pt-5 animate-fadeIn">
          {/* Tactics */}
          <div>
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Target className={`h-3.5 w-3.5 ${villain.color}`} /> {t('villains.tactics')}
            </h3>
            <ul className="space-y-2">
              {villain.tactics.map((tactic, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-gray-300 font-medium">
                  <span className={`mt-0.5 h-1.5 w-1.5 rounded-full shrink-0 ${villain.bgGlow} border ${villain.border}`} style={{ backgroundColor: 'currentcolor' }} />
                  {tactic}
                </li>
              ))}
            </ul>
          </div>

          {/* Red Flags */}
          <div>
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" /> {t('villains.red_flags')}
            </h3>
            <ul className="space-y-2">
              {villain.redFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-gray-300 font-medium">
                  <AlertTriangle className="h-3 w-3 text-rose-400 shrink-0 mt-0.5" />
                  {flag}
                </li>
              ))}
            </ul>
          </div>

          {/* Real World Example */}
          <div className={`p-4 rounded-xl ${villain.bgGlow} border ${villain.border}`}>
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Star className={`h-3.5 w-3.5 ${villain.color}`} /> {t('villains.case_study')}
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed font-medium">
              {villain.realWorldExample}
            </p>
            <p className="text-[10px] text-gray-500 italic mt-2">Source: {villain.exampleSource}</p>
          </div>

          {/* Defense */}
          <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <h3 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Lightbulb className="h-3.5 w-3.5" /> {t('villains.defense')}
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed font-medium">
              {villain.defenseStrategy}
            </p>
          </div>

          {/* CTA to Training */}
          <Link
            href="/training"
            className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-border-glass bg-white/3 hover:bg-white/5 text-xs font-bold text-gray-300 hover:text-white transition-all"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {t('villains.train_cta')} {villain.name}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </GlassCard>
  );
}

export default function VillainsPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-wider mb-4">
          <ShieldAlert className="h-3.5 w-3.5" /> {t('villains.badge')}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          {t('villains.title')} <span className="text-gradient-rose">{t('villains.title_highlight')}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-gray-400 leading-relaxed">
          {t('villains.subtitle')}
        </p>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {VILLAINS.map(v => (
          <div key={v.id} className={`p-4 rounded-xl border ${v.border} ${v.bgGlow} text-center`}>
            <div className={`flex justify-center mb-2 ${v.color}`}>{v.icon}</div>
            <p className={`text-sm font-extrabold ${v.color}`}>{v.name}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{t('villains.archetype')}</p>
          </div>
        ))}
      </div>

      {/* Villain Cards */}
      <div className="space-y-6">
        {VILLAINS.map(villain => (
          <VillainCard key={villain.id} villain={villain} />
        ))}
      </div>

      {/* CTA */}
      <GlassCard className="mt-8 text-center border-brand-primary/20">
        <h3 className="text-lg font-extrabold text-white mb-2">{t('villains.ready_title')}</h3>
        <p className="text-sm text-gray-400 mb-5">
          {t('villains.ready_desc')}
        </p>
        <Link
          href="/training"
          className="inline-flex items-center gap-2 py-3 px-8 rounded-xl font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 transition-all shadow-lg shadow-brand-primary/20"
        >
          <BookOpen className="h-5 w-5" />
          {t('villains.start_training')}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </GlassCard>
    </div>
  );
}
