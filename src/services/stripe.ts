import { dbService } from './db';

const STRIPE_SECRET_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export const stripeService = {
  isConfigured(): boolean {
    return !!STRIPE_SECRET_KEY;
  },

  async createCheckoutSession(tier: 'Pro' | 'Team' | 'School'): Promise<{ url?: string; isMock: boolean }> {
    if (this.isConfigured()) {
      try {
        const response = await fetch('/api/stripe/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ tier })
        });
        if (response.ok) {
          const data = await response.json();
          return { url: data.url, isMock: false };
        }
      } catch (err) {
        console.error('Stripe API checkout failed, falling back to mock:', err);
      }
    }

    // Return mock checkout trigger
    return { isMock: true };
  },

  // Simulated Checkout completion (for demo)
  async completeMockCheckout(tier: 'Pro' | 'Team' | 'School'): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing delay
    await dbService.setUserTier(tier);
  }
};
