'use client';

import React, { useState, useEffect } from 'react';
import { 
  Check, 
  Sparkles, 
  ShieldCheck, 
  CreditCard, 
  School as SchoolIcon, 
  Users, 
  User, 
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { dbService } from '@/services/db';
import { stripeService } from '@/services/stripe';
import { useLanguage } from '@/context/LanguageContext';

export default function Pricing() {
  const { t } = useLanguage();
  // SSR-safe: always start with 'Free' on both server and client.
  // The useEffect below refreshes from localStorage/Supabase after mount.
  const [activeTier, setActiveTier] = useState<'Free' | 'Pro' | 'Team' | 'School'>('Free');
  const [modalOpen, setModalOpen] = useState(false);
  const [checkoutTier, setCheckoutTier] = useState<'Pro' | 'Team' | 'School' | null>(null);
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    // Async refresh to ensure accuracy from Supabase
    dbService.getUserTier().then(tier => setActiveTier(tier));
  }, []);

  const handleSubscribe = async (tier: 'Pro' | 'Team' | 'School') => {
    setCheckoutTier(tier);
    const session = await stripeService.createCheckoutSession(tier);
    if (session.isMock) {
      setModalOpen(true);
    } else if (session.url) {
      window.location.href = session.url;
    }
  };

  const handleMockCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTier) return;
    setProcessing(true);
    
    // Simulate processing via Stripe mock
    await stripeService.completeMockCheckout(checkoutTier);
    
    setProcessing(false);
    setPaymentSuccess(true);
    
    // Dispatch upgrade event to update layout state (Navbar)
    window.dispatchEvent(new Event('veri-tier-updated'));
    setActiveTier(checkoutTier);

    setTimeout(() => {
      setPaymentSuccess(false);
      setModalOpen(false);
      setCheckoutTier(null);
      // Reset card inputs
      setCardNumber('');
      setCardExpiry('');
      setCardCvc('');
      setCardName('');
    }, 2000);
  };

  const tiers = [
    {
      name: 'Free' as const,
      price: '$0',
      period: t('common.forever', 'forever'),
      desc: 'Essential media literacy tools for casual scrollers.',
      icon: User,
      iconColor: 'text-gray-400',
      btnText: t('pricing.current_plan'),
      features: [
        '5 Trust Reports per day',
        'Daily Training Mode battles',
        'Basic sources verification',
        'Community Leaderboard access'
      ]
    },
    {
      name: 'Pro' as const,
      price: '$6.99',
      period: t('common.month', 'month'),
      desc: 'Full trust tools for digital creators & students.',
      icon: Sparkles,
      iconColor: 'text-brand-primary',
      btnText: t('common.upgrade_pro', 'Upgrade to Pro'),
      popular: true,
      features: [
        'Unlimited Trust Reports',
        'Deep source analysis & links',
        'Creator Mode (Caption audits)',
        'Perspective panel (Global media frames)',
        'Priority verification engine'
      ]
    },
    {
      name: 'Team' as const,
      price: '$49',
      period: t('common.month', 'month'),
      desc: 'Shared check systems for creator teams & newsrooms.',
      icon: Users,
      iconColor: 'text-brand-secondary',
      btnText: t('common.subscribe_team', 'Subscribe Team'),
      features: [
        'Up to 10 editor seats',
        'Shared verification history dashboard',
        'Brand-safety alert exports',
        'Direct API integrations',
        'Custom workspace domains'
      ]
    },
    {
      name: 'School' as const,
      price: '$199',
      period: t('common.year', 'year'),
      desc: 'MIL curriculum dashboards for classrooms.',
      icon: SchoolIcon,
      iconColor: 'text-emerald-400',
      btnText: t('common.get_school', 'Get School Plan'),
      features: [
        'Unlimited seats for students',
        'Teacher progress dashboard',
        'Class vs Class Leaderboard battles',
        'Downloadable MIL teaching materials',
        'Cross-subsidized: free licensing for under-resourced institutions'
      ]
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero Header */}
      <div className="text-center mb-16">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">
          {t('pricing.title')} <span className="text-gradient-purple-blue">{t('pricing.title_highlight')}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-gray-400 sm:text-base md:mt-5 md:max-w-xl">
          {t('pricing.subtitle')}
        </p>
      </div>

      {/* Grid Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          const isCurrent = activeTier === tier.name;
          return (
            <GlassCard 
              key={tier.name}
              className={`flex flex-col justify-between relative overflow-hidden ${
                tier.popular ? 'border-brand-primary ring-1 ring-brand-primary' : 'border-border-glass'
              }`}
            >
              {tier.popular && (
                <div className="absolute top-0 right-0 bg-brand-primary text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-bl-xl">
                  {t('pricing.popular')}
                </div>
              )}
              
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Icon className={`h-6 w-6 ${tier.iconColor}`} />
                  <h3 className="text-lg font-bold text-white">
                    {tier.name === 'Team' ? 'Team / Agency' : tier.name}
                  </h3>
                </div>
                <p className="text-xs text-gray-400 min-h-[40px]">{tier.desc}</p>
                
                <div className="flex items-baseline my-6">
                  <span className="text-4xl font-extrabold text-white">{tier.price}</span>
                  <span className="text-xs text-gray-400 font-semibold ml-1">/{tier.period}</span>
                </div>

                <ul className="space-y-3.5 my-6 text-xs text-gray-300 font-medium">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <Check className="h-4 w-4 text-brand-secondary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                {tier.name === 'Free' ? (
                  <button
                    disabled
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center border transition-all ${
                      isCurrent 
                        ? 'border-gray-500/20 bg-gray-500/10 text-gray-400' 
                        : 'border-border-glass bg-white/3 text-gray-300'
                    }`}
                  >
                    {isCurrent ? t('pricing.current_plan') : t('pricing.downgrade')}
                  </button>
                ) : (
                  <button
                    onClick={() => handleSubscribe(tier.name)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center transition-all ${
                      isCurrent
                        ? 'border border-brand-primary bg-brand-primary/10 text-brand-primary cursor-default'
                        : tier.popular
                        ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white hover:opacity-90 shadow-md shadow-brand-primary/15'
                        : 'border border-border-glass bg-white/3 text-white hover:bg-white/5 hover:border-brand-secondary/40'
                    }`}
                  >
                    {isCurrent ? t('pricing.active_sub') : tier.btnText}
                  </button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Stripe Mock Checkout Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <GlassCard className="max-w-md w-full border-brand-primary/30 p-6 relative overflow-hidden bg-slate-950/90 shadow-2xl">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
            >
              <X className="h-5 w-5" />
            </button>

            {paymentSuccess ? (
              <div className="text-center py-8 flex flex-col items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-bounce">
                  <ShieldCheck className="h-9 w-9" />
                </div>
                  <h3 className="text-xl font-bold text-white">{t('pricing.payment_success')}</h3>
                  <p className="text-sm text-gray-400">
                    {t('pricing.payment_congrats')} <span className="text-brand-secondary font-bold">{checkoutTier}</span> {t('pricing.payment_plan')}
                  </p>
              </div>
            ) : (
              <form onSubmit={handleMockCheckoutSubmit} className="space-y-5">
                <div className="flex items-center gap-2 border-b border-border-glass pb-3">
                  <CreditCard className="h-5.5 w-5.5 text-brand-primary" />
                  <h3 className="text-lg font-bold text-white">{t('pricing.checkout_title')}</h3>
                </div>

                  <div className="p-3 bg-brand-primary/5 rounded-xl border border-brand-primary/10 text-xs text-gray-300">
                    {t('pricing.checkout_desc')} <span className="font-bold text-white">{checkoutTier}</span> {t('pricing.checkout_desc2')}
                  </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-gray-400">{t('pricing.cardholder')}</label>
                    <input 
                      type="text" 
                      required
                      value={cardName}
                      onChange={e => setCardName(e.target.value)}
                      placeholder="Jane Doe" 
                      className="w-full text-sm rounded-lg bg-black/40 border border-border-glass px-3.5 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-primary transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-gray-400">{t('pricing.card_number')}</label>
                    <input 
                      type="text" 
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={e => {
                        // format to card chunks
                        const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setCardNumber(val);
                      }}
                      placeholder="4242 4242 4242 4242" 
                      className="w-full text-sm rounded-lg bg-black/40 border border-border-glass px-3.5 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-primary transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-gray-400">{t('pricing.expiry')}</label>
                      <input 
                        type="text" 
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val.length >= 2) {
                            setCardExpiry(val.substring(0, 2) + '/' + val.substring(2, 4));
                          } else {
                            setCardExpiry(val);
                          }
                        }}
                        placeholder="MM/YY" 
                        className="w-full text-sm rounded-lg bg-black/40 border border-border-glass px-3.5 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-primary transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-gray-400">{t('pricing.cvc')}</label>
                      <input 
                        type="password" 
                        required
                        maxLength={3}
                        value={cardCvc}
                        onChange={e => setCardCvc(e.target.value.replace(/\D/g, ''))}
                        placeholder="123" 
                        className="w-full text-sm rounded-lg bg-black/40 border border-border-glass px-3.5 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-primary transition-all"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 disabled:opacity-50 transition-all shadow-lg"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      {t('pricing.processing')}
                    </>
                  ) : (
                    <>
                      {t('pricing.pay_simulated')}
                      <ChevronRight className="h-4.5 w-4.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
