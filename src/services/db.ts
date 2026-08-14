import { createClient } from '@supabase/supabase-js';

// Types
export interface TrustCheck {
  id: string;
  userId: string;
  inputType: 'text' | 'url' | 'image';
  inputContent: string;
  trustLabel: 'verified' | 'unverified' | 'risk' | 'opinion';
  confidence: number;
  reasoning: string;
  sources: Array<{ title: string; url: string; publisher: string; date?: string; label?: string }>;
  reflectQuestions: string[];
  perspectivePanel: Array<{ region: string; summary: string }>;
  createdAt: string;
}

export interface UserStreak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  xp: number;
  lastActiveDate: string;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  streak: number;
  xp: number;
  tier: 'Free' | 'Pro' | 'Team' | 'School';
}

// Initialise Supabase Client if env variables exist and URL is valid
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isValidHttpUrl = (urlStr: string) => {
  try {
    const u = new URL(urlStr);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export const supabase = (isValidHttpUrl(supabaseUrl) && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const isServer = typeof window === 'undefined';

// ─── In-Memory Cache (client-side) ────────────────────────────────────────────
// Eliminates repeated localStorage reads on every call
let memCache: {
  checks?: TrustCheck[];
  streak?: UserStreak;
  tier?: 'Free' | 'Pro' | 'Team' | 'School';
  leaderboard?: LeaderboardEntry[];
  seeded?: boolean;
} = {};

const invalidateCache = (key?: keyof typeof memCache) => {
  if (key) {
    delete memCache[key];
  } else {
    memCache = {};
  }
};

// ─── In-Memory Database for Server-Side ───────────────────────────────────────
const globalServerDb: {
  checks: TrustCheck[];
  streaks: Record<string, UserStreak>;
  leaderboard: LeaderboardEntry[];
} = {
  checks: [],
  streaks: {},
  leaderboard: [
    { userId: 'u1', name: 'Alex M.',   streak: 14, xp: 1450, tier: 'Pro'    },
    { userId: 'u2', name: 'Sophia R.', streak: 9,  xp: 980,  tier: 'School' },
    { userId: 'u3', name: 'David K.',  streak: 7,  xp: 720,  tier: 'Free'   },
    { userId: 'u4', name: 'Emma W.',   streak: 5,  xp: 550,  tier: 'School' },
    { userId: 'u5', name: 'Li Wei',    streak: 4,  xp: 420,  tier: 'Free'   },
  ],
};

// ─── LocalStorage Helpers ─────────────────────────────────────────────────────
const getClientData = <T>(key: string, defaultValue: T): T => {
  if (isServer) return defaultValue;
  try {
    const data = localStorage.getItem(`veri_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveClientData = (key: string, data: unknown) => {
  if (isServer) return;
  try {
    localStorage.setItem(`veri_${key}`, JSON.stringify(data));
  } catch {}
};

// ─── Seed default data ONCE ───────────────────────────────────────────────────
const seedMockData = () => {
  if (isServer || memCache.seeded) return; // ← only seed once per session

  const existingChecks = getClientData<TrustCheck[]>('checks', []);
  if (existingChecks.length === 0) {
    const defaultChecks: TrustCheck[] = [
      {
        id: 'c1',
        userId: 'currentUser',
        inputType: 'text',
        inputContent: 'Giant whale barnacle-removal video shows a mechanical claw pulling off parasites.',
        trustLabel: 'risk',
        confidence: 95,
        reasoning: 'The video circulating on social media features CGI/3D animation rather than real marine wildlife. While whale barnacles are real parasites, the specific clip utilizes digital effects to exaggerate the process for viral views.',
        sources: [
          { title: 'Fact Check: Viral barnacle removal video is CGI', url: 'https://www.snopes.com/fact-check/', publisher: 'Snopes Fact Check', label: 'False / CGI' },
          { title: 'Marine biology reference on whale barnacles', url: 'https://en.wikipedia.org/wiki/Whale_barnacle', publisher: 'Wikipedia Science', label: 'Reference' },
        ],
        reflectQuestions: [
          'What visual elements in the video feel too clean or mechanical to be real life?',
          'Who benefits from making this look like an actual wildlife extraction?',
        ],
        perspectivePanel: [
          { region: 'Global Science Outlets', summary: 'Focused on debunking the CGI and explaining real marine biology.' },
          { region: 'Social Media Trends', summary: 'Widely shared as "satisfying rescue videos" without context.' },
        ],
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
      {
        id: 'c2',
        userId: 'currentUser',
        inputType: 'url',
        inputContent: 'https://www.reuters.com/fact-check/',
        trustLabel: 'unverified',
        confidence: 80,
        reasoning: 'Claims of a full blackout across the Iberian Peninsula are exaggerated. Grid operators confirmed a brief 10-minute frequency disturbance. There is no evidence of a nationwide grid collapse.',
        sources: [
          { title: 'Reuters Fact Check: Iberian Power Outage', url: 'https://www.reuters.com/fact-check/', publisher: 'Reuters Fact Check', label: 'Official Statement' },
        ],
        reflectQuestions: [
          'Why might a localized 10-minute outage be reported as a national blackout?',
          'Does the source cite official grid operators or emotional user comments?',
        ],
        perspectivePanel: [
          { region: 'Iberian Local News', summary: 'Reported as a minor 10-minute frequency dip due to interconnector maintenance.' },
          { region: 'International Telegram Channels', summary: 'Framed as the start of a European energy grid collapse.' },
        ],
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
      },
    ];
    saveClientData('checks', defaultChecks);
    memCache.checks = defaultChecks;
  } else {
    memCache.checks = existingChecks;
  }

  if (!getClientData<UserStreak | null>('streak', null)) {
    const defaultStreak: UserStreak = {
      userId: 'currentUser',
      currentStreak: 3,
      longestStreak: 5,
      xp: 320,
      lastActiveDate: new Date().toISOString(),
    };
    saveClientData('streak', defaultStreak);
    memCache.streak = defaultStreak;
  }

  memCache.seeded = true;
};

// ─── Database Service Adapter ──────────────────────────────────────────────────
export const dbService = {

  // ── Checks History ──────────────────────────────────────────────────────────
  async saveCheck(check: Omit<TrustCheck, 'id' | 'createdAt'>): Promise<TrustCheck> {
    const newCheck: TrustCheck = {
      ...check,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('checks').insert(newCheck).select().single();
      if (!error && data) return data as TrustCheck;
    }

    if (!isServer) {
      seedMockData();
      const checks = memCache.checks ?? getClientData<TrustCheck[]>('checks', []);
      checks.unshift(newCheck);
      saveClientData('checks', checks);
      memCache.checks = checks;
      // Award XP for submitting
      await this.addXP(50);
    } else {
      globalServerDb.checks.unshift(newCheck);
    }

    return newCheck;
  },

  getChecksSync(userId: string = 'currentUser'): TrustCheck[] {
    if (isServer) return globalServerDb.checks.filter(c => c.userId === userId);
    if (memCache.checks) return memCache.checks.filter(c => c.userId === userId);
    seedMockData();
    const all = memCache.checks ?? getClientData<TrustCheck[]>('checks', []);
    return all.filter(c => c.userId === userId);
  },

  async getChecks(userId: string = 'currentUser'): Promise<TrustCheck[]> {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('checks').select('*').eq('user_id', userId).order('created_at', { ascending: false });
        if (!error && data && data.length > 0) return data as TrustCheck[];
      } catch {}
    }

    return this.getChecksSync(userId);
  },

  async getCheckById(id: string): Promise<TrustCheck | null> {
    if (supabase) {
      try {
        const { data, error } = await supabase.from('checks').select('*').eq('id', id).single();
        if (!error && data) return data as TrustCheck;
      } catch {}
    }

    return this.getChecksSync().find(c => c.id === id) || null;
  },

  // ── Streaks & Gamification ─────────────────────────────────────────────────
  // SYNC version — used by Navbar for instant reads without async overhead
  getUserStreakSync(userId: string = 'currentUser'): UserStreak {
    if (isServer) return { userId, currentStreak: 0, longestStreak: 0, xp: 0, lastActiveDate: new Date().toISOString() };
    if (memCache.streak) return memCache.streak;
    seedMockData();
    const defaultStreak: UserStreak = { userId, currentStreak: 3, longestStreak: 5, xp: 320, lastActiveDate: new Date().toISOString() };
    const s = getClientData<UserStreak>('streak', defaultStreak);
    memCache.streak = s;
    return s;
  },

  async getUserStreak(userId: string = 'currentUser'): Promise<UserStreak> {
    if (supabase) {
      const { data, error } = await supabase.from('streaks').select('*').eq('user_id', userId).single();
      if (!error && data) return data as UserStreak;
    }
    return this.getUserStreakSync(userId);
  },

  async incrementStreak(userId: string = 'currentUser'): Promise<UserStreak> {
    seedMockData();
    const currentStreakObj = this.getUserStreakSync(userId);
    const today = new Date().toDateString();
    const lastActive = new Date(currentStreakObj.lastActiveDate).toDateString();

    let newStreak = currentStreakObj.currentStreak;
    if (today !== lastActive) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      newStreak = lastActive === yesterday.toDateString() ? newStreak + 1 : 1;
    }

    const updated: UserStreak = {
      ...currentStreakObj,
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, currentStreakObj.longestStreak),
      xp: currentStreakObj.xp + 100,
      lastActiveDate: new Date().toISOString(),
    };

    if (supabase) await supabase.from('streaks').upsert(updated);

    if (!isServer) {
      saveClientData('streak', updated);
      memCache.streak = updated;

      const leaderboard = this.getLeaderboardSync();
      const userIndex = leaderboard.findIndex(l => l.userId === userId);
      if (userIndex !== -1) {
        leaderboard[userIndex].streak = updated.currentStreak;
        leaderboard[userIndex].xp = updated.xp;
      } else {
        leaderboard.push({ userId, name: 'You (Copilot)', streak: updated.currentStreak, xp: updated.xp, tier: this.getUserTierSync() });
      }
      saveClientData('leaderboard', leaderboard);
      memCache.leaderboard = leaderboard;
    } else {
      globalServerDb.streaks[userId] = updated;
    }

    return updated;
  },

  async addXP(amount: number, userId: string = 'currentUser'): Promise<UserStreak> {
    const currentStreakObj = this.getUserStreakSync(userId);
    const updated: UserStreak = { ...currentStreakObj, xp: currentStreakObj.xp + amount };

    if (supabase) await supabase.from('streaks').upsert(updated);

    if (!isServer) {
      saveClientData('streak', updated);
      memCache.streak = updated;

      const leaderboard = this.getLeaderboardSync();
      const idx = leaderboard.findIndex(l => l.userId === userId);
      if (idx !== -1) { leaderboard[idx].xp = updated.xp; saveClientData('leaderboard', leaderboard); memCache.leaderboard = leaderboard; }
    } else {
      globalServerDb.streaks[userId] = updated;
    }

    return updated;
  },

  // ── Leaderboard ─────────────────────────────────────────────────────────────
  getLeaderboardSync(): LeaderboardEntry[] {
    if (isServer) return globalServerDb.leaderboard;
    if (memCache.leaderboard) return memCache.leaderboard;

    const localL = getClientData<LeaderboardEntry[]>('leaderboard', []);
    if (localL.length === 0) {
      const defaultLB = [
        ...globalServerDb.leaderboard,
        { userId: 'currentUser', name: 'You (Copilot)', streak: 3, xp: 320, tier: 'Free' as const },
      ];
      saveClientData('leaderboard', defaultLB);
      memCache.leaderboard = defaultLB;
      return defaultLB;
    }
    memCache.leaderboard = localL;
    return localL;
  },

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    if (supabase) {
      const { data, error } = await supabase.from('leaderboard').select('*').order('xp', { ascending: false });
      if (!error && data) return data as LeaderboardEntry[];
    }
    return this.getLeaderboardSync().sort((a, b) => b.xp - a.xp);
  },

  // ── User Tier ──────────────────────────────────────────────────────────────
  getUserTierSync(): 'Free' | 'Pro' | 'Team' | 'School' {
    if (isServer) return 'Free';
    if (memCache.tier) return memCache.tier;
    const t = getClientData<'Free' | 'Pro' | 'Team' | 'School'>('user_tier', 'Free');
    memCache.tier = t;
    return t;
  },

  async getUserTier(): Promise<'Free' | 'Pro' | 'Team' | 'School'> {
    return this.getUserTierSync();
  },

  async setUserTier(tier: 'Free' | 'Pro' | 'Team' | 'School'): Promise<void> {
    if (isServer) return;
    saveClientData('user_tier', tier);
    memCache.tier = tier;

    const leaderboard = this.getLeaderboardSync();
    const idx = leaderboard.findIndex(l => l.userId === 'currentUser');
    if (idx !== -1) { leaderboard[idx].tier = tier; saveClientData('leaderboard', leaderboard); memCache.leaderboard = leaderboard; }
  },

  // ── Cache control ──────────────────────────────────────────────────────────
  clearCache() { invalidateCache(); },
};
