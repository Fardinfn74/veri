'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen, Flame, Sparkles, ArrowRight, ShieldAlert,
  Award, AlertCircle, ThumbsUp, XCircle, TrendingUp, ChevronRight
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService } from '@/services/db';
import { quizQuestions } from '@/services/quizData';
import { ConfettiCelebration, StreakMilestoneToast } from '@/components/ConfettiCelebration';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

const STREAK_MILESTONES = [3, 7, 14, 30];

export default function TrainingMode() {
  const router = useRouter();
  const { t } = useLanguage();
  const [gameState, setGameState] = useState<'intro' | 'quiz' | 'summary'>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [milestonStreak, setMilestoneStreak] = useState<number | null>(null);

  // Shuffle questions synchronously at init time — avoids the loading spinner
  const [questions] = useState(() => {
    const shuffled = [...quizQuestions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
  });

  useEffect(() => {
    // Use sync cache for instant UI; async call only to ensure freshness
    const cached = dbService.getUserStreakSync();
    setStreak(cached.currentStreak);
    setXp(cached.xp);
  }, []);

  const handleStartQuiz = () => {
    setGameState('quiz');
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setXpEarned(0);
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedAnswer(index);
    setIsAnswered(true);

    const isCorrect = index === questions[currentQuestionIndex].correctIndex;
    if (isCorrect) {
      setScore(prev => prev + 1);
      setXpEarned(prev => prev + 20);
    } else {
      setXpEarned(prev => prev + 5);
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      const updatedStreak = await dbService.incrementStreak();
      await dbService.addXP(xpEarned);

      setStreak(updatedStreak.currentStreak);
      setXp(updatedStreak.xp);
      setGameState('summary');

      // Check for milestone
      const newStreak = updatedStreak.currentStreak;
      if (STREAK_MILESTONES.includes(newStreak)) {
        setShowConfetti(true);
        setMilestoneStreak(newStreak);
      }

      window.dispatchEvent(new Event('veri-streak-updated'));
    }
  };

  // questions is always pre-populated synchronously — no spinner needed

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Confetti + Milestone Toast */}
      <ConfettiCelebration active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {milestonStreak && (
        <StreakMilestoneToast
          streak={milestonStreak}
          onClose={() => setMilestoneStreak(null)}
        />
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-border-glass pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-brand-secondary" />
            {t('training.title')}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {t('training.subtitle')}
          </p>
        </div>

        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-bold">
            <Flame className="h-5 w-5 fill-current" />
            <span>{streak} {t('nav.streak')}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-secondary/10 border border-brand-secondary/20 text-brand-secondary text-sm font-bold">
            <Sparkles className="h-5 w-5 fill-current" />
            <span>{xp} XP</span>
          </div>
        </div>
      </div>

      {/* Intro Screen */}
      {gameState === 'intro' && (
        <div className="space-y-6">
          <GlassCard className="border-brand-primary/20 relative overflow-hidden p-8 text-center flex flex-col items-center">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 h-48 w-48 rounded-full bg-brand-primary/10 blur-3xl" />

            <div className="h-16 w-16 rounded-full bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary mb-4">
              <Award className="h-9 w-9" />
            </div>

            <h2 className="text-2xl font-extrabold text-white">{t('training.title')}</h2>
            <p className="text-gray-400 max-w-xl mt-3 text-sm leading-relaxed">
              {t('training.subtitle')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg mt-8 text-left">
              <div className="p-4 rounded-xl bg-white/3 border border-border-glass flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-brand-secondary shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">Villain Archetypes</h4>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">Recognize how Agitators, Thieves, and Manipulators structure viral rumors.</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/3 border border-border-glass flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-white">Earn XP & Badges</h4>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">+20 XP for correct judgments. Hit 3, 7, 14, or 30-day streaks to unlock milestone badges.</p>
                </div>
              </div>
            </div>

            {/* Streak milestone hints */}
            <div className="flex gap-3 mt-6 flex-wrap justify-center">
              {[
                { days: 3, badge: '🔥 Fact Checker' },
                { days: 7, badge: '⚡ Truth Seeker' },
                { days: 14, badge: '🛡️ Info Guardian' },
                { days: 30, badge: '🌟 MIL Champion' },
              ].map(m => (
                <div
                  key={m.days}
                  className={`px-3 py-1.5 rounded-full border text-xs font-bold ${
                    streak >= m.days
                      ? 'border-brand-primary/40 bg-brand-primary/10 text-brand-primary'
                      : 'border-border-glass bg-white/3 text-gray-500'
                  }`}
                >
                  {streak >= m.days ? '✓ ' : `${m.days}d: `}{m.badge}
                </div>
              ))}
            </div>

            <button
              onClick={handleStartQuiz}
              className="mt-8 flex items-center justify-center gap-2 py-3 px-8 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 transition-all shadow-lg shadow-brand-primary/20"
            >
              {t('training.start')}
              <ArrowRight className="h-5 w-5" />
            </button>
          </GlassCard>
        </div>
      )}

      {/* Quiz Screen */}
      {gameState === 'quiz' && (
        <div className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 font-bold uppercase tracking-wider">
              <span>DAILY CHALLENGE</span>
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
              <div
                className="bg-gradient-to-r from-brand-primary to-brand-secondary h-full transition-all duration-300"
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <GlassCard className="border-border-glass">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wide bg-brand-accent/20 border border-brand-accent/30 text-brand-accent">
                VILLAIN: {questions[currentQuestionIndex].villainArchetype}
              </span>
              <span className="text-2xs text-gray-500 font-semibold">• Case {questions[currentQuestionIndex].id}</span>
            </div>

            <p className="text-lg font-bold text-white leading-snug">
              {questions[currentQuestionIndex].claim}
            </p>
            <span className="block text-2xs text-gray-400 mt-2 italic">
              Source: {questions[currentQuestionIndex].source}
            </span>
          </GlassCard>

          {/* Options */}
          <div className="space-y-3">
            {questions[currentQuestionIndex].options.map((option, i) => {
              const isCorrect = i === questions[currentQuestionIndex].correctIndex;
              const isSelected = i === selectedAnswer;

              let btnStyle = 'border-border-glass bg-white/3 text-gray-300 hover:bg-white/5 hover:border-brand-secondary/40';
              let icon = <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-white" />;

              if (isAnswered) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-bold';
                  icon = <ThumbsUp className="h-4 w-4 text-emerald-400 shrink-0" />;
                } else if (isSelected) {
                  btnStyle = 'border-rose-500/30 bg-rose-500/10 text-rose-400 font-bold';
                  icon = <XCircle className="h-4 w-4 text-rose-400 shrink-0" />;
                } else {
                  btnStyle = 'border-border-glass bg-black/20 text-gray-500 opacity-60';
                }
              }

              return (
                <button
                  key={i}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(i)}
                  className={`w-full flex items-center justify-between text-left p-4 rounded-xl border transition-all text-sm group font-medium ${btnStyle}`}
                  aria-pressed={isSelected}
                >
                  <span className="pr-4">{option}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {isAnswered && (
            <GlassCard className="border-brand-primary/20 bg-brand-primary/5 animate-fadeIn">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5 mb-2">
                <AlertCircle className="h-4 w-4 text-brand-primary" />
                Archetype Breakdown: The {questions[currentQuestionIndex].villainArchetype}
              </h4>
              <p className="text-xs text-gray-400 font-semibold mb-3 leading-relaxed">
                {questions[currentQuestionIndex].archetypeDesc}
              </p>
              <div className="p-3 bg-black/40 rounded-lg border border-white/5 text-xs text-gray-300 leading-relaxed font-semibold">
                {questions[currentQuestionIndex].explanation}
              </div>

              <div className="flex items-center justify-between mt-4">
                <span className={`text-xs font-bold ${selectedAnswer === questions[currentQuestionIndex].correctIndex ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {selectedAnswer === questions[currentQuestionIndex].correctIndex ? `+20 XP ✓` : '+5 XP for effort'}
                </span>
                <button
                  onClick={handleNextQuestion}
                  className="flex items-center gap-1.5 py-2 px-5 rounded-lg bg-brand-primary text-white font-bold text-xs hover:opacity-90 transition-all"
                >
                  {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Battle'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* Summary Screen */}
      {gameState === 'summary' && (
        <div className="space-y-6 max-w-lg mx-auto">
          <GlassCard className="border-emerald-500/20 text-center p-8 flex flex-col items-center relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

            <div className="h-16 w-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
              <Award className="h-9 w-9" />
            </div>

            <h2 className="text-2xl font-extrabold text-white">Daily Battle Won!</h2>
            <p className="text-sm text-gray-400 mt-2">
              You scored <span className="font-bold text-white">{score} / {questions.length}</span> correct judgments.
            </p>

            <div className="w-full bg-black/40 border border-border-glass rounded-xl p-4 my-6 space-y-3 text-left">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-bold uppercase">Active Streak</span>
                <span className="text-orange-400 font-bold flex items-center gap-1">
                  <Flame className="h-4 w-4 fill-current" /> {streak} Day{streak !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-border-glass pt-3">
                <span className="text-gray-400 font-bold uppercase">XP Earned</span>
                <span className="text-brand-secondary font-bold flex items-center gap-1">
                  <Sparkles className="h-4 w-4 fill-current" /> +{xpEarned} XP
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-border-glass pt-3">
                <span className="text-gray-400 font-bold uppercase">Accuracy</span>
                <span className="text-white font-bold">
                  {Math.round((score / questions.length) * 100)}%
                </span>
              </div>
            </div>

            <div className="w-full space-y-3">
              <button
                onClick={() => router.push('/')}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 transition-all shadow-md shadow-brand-primary/10"
              >
                Back to Copilot Dashboard
              </button>
              <button
                onClick={() => router.push('/leaderboard')}
                className="w-full py-3 px-4 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 text-sm font-bold text-white transition-all"
              >
                Check Leaderboard Rankings
              </button>
              <button
                onClick={() => router.push('/villains')}
                className="w-full py-3 px-4 rounded-xl border border-border-glass bg-white/3 hover:bg-white/5 text-sm font-bold text-gray-300 transition-all"
              >
                Study the Villain Archetypes →
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
