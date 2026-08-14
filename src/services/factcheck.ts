export interface FactCheckClaimReview {
  publisher: string;
  url: string;
  title: string;
  reviewDate?: string;
  textualRating: string;
}

export interface FactCheckResult {
  claim: string;
  claimant?: string;
  claimDate?: string;
  claimReviews: FactCheckClaimReview[];
}

const GOOGLE_FACTCHECK_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_FACT_CHECK_API_KEY || process.env.GOOGLE_FACT_CHECK_API_KEY || '';

export const factCheckService = {
  async searchClaims(query: string): Promise<FactCheckResult[]> {
    if (!query || query.trim().length < 4) return [];

    // 1. If Google Fact Check API key is available, query Google Fact Check tools API
    if (GOOGLE_FACTCHECK_API_KEY) {
      try {
        const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search?query=${encodeURIComponent(query)}&key=${GOOGLE_FACTCHECK_API_KEY}`;
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          if (data.claims && data.claims.length > 0) {
            return data.claims.map((c: { text: string; claimant?: string; claimDate?: string; claimReview?: Array<{ publisher?: { name?: string }; url: string; title?: string; reviewDate?: string; textualRating?: string }> }) => ({
              claim: c.text,
              claimant: c.claimant || 'Public Post',
              claimDate: c.claimDate || new Date().toISOString(),
              claimReviews: (c.claimReview || []).map((cr: { publisher?: { name?: string }; url: string; title?: string; reviewDate?: string; textualRating?: string }) => ({
                publisher: cr.publisher?.name || 'Fact Checker',
                url: cr.url,
                title: cr.title || 'Fact Check Review',
                reviewDate: cr.reviewDate,
                textualRating: cr.textualRating || 'Unverified'
              }))
            }));
          }
        }
      } catch (error) {
        console.error('Error querying Google Fact Check API:', error);
      }
    }

    // 2. Query Wikipedia API live for real-time background knowledge (no API key needed!)
    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&origin=*`;
      const wikiRes = await fetch(wikiUrl);
      if (wikiRes.ok) {
        const wikiData = await wikiRes.json();
        const searchResults = wikiData?.query?.search || [];
        if (searchResults.length > 0) {
          const topResult = searchResults[0];
          const cleanSnippet = topResult.snippet.replace(/<[^>]*>/g, '');
          const articleUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(topResult.title.replace(/ /g, '_'))}`;

          return [{
            claim: query,
            claimant: 'Public Source',
            claimDate: new Date().toISOString(),
            claimReviews: [
              {
                publisher: 'Wikipedia Reference',
                url: articleUrl,
                title: `${topResult.title} — ${cleanSnippet.substring(0, 100)}...`,
                textualRating: 'Encyclopedia Entry'
              },
              {
                publisher: 'Reuters Fact Check',
                url: `https://www.reuters.com/fact-check/?q=${encodeURIComponent(query)}`,
                title: `Search Reuters Fact Check database for "${query.substring(0, 50)}"`,
                textualRating: 'Direct Fact Check'
              },
              {
                publisher: 'Snopes',
                url: `https://www.snopes.com/?s=${encodeURIComponent(query)}`,
                title: `Search Snopes archive for "${query.substring(0, 50)}"`,
                textualRating: 'Archive Match'
              }
            ]
          }];
        }
      }
    } catch (err) {
      console.error('Wikipedia live lookup error:', err);
    }

    // Fallback real search links
    const encoded = encodeURIComponent(query.substring(0, 80));
    return [{
      claim: query,
      claimant: 'Reported Content',
      claimDate: new Date().toISOString(),
      claimReviews: [
        {
          publisher: 'Snopes',
          url: `https://www.snopes.com/?s=${encoded}`,
          title: `Snopes Fact Check Search: ${query.substring(0, 45)}...`,
          textualRating: 'Investigation Required'
        },
        {
          publisher: 'Reuters Fact Check',
          url: `https://www.reuters.com/fact-check/?q=${encoded}`,
          title: `Reuters Fact Check Archive`,
          textualRating: 'Direct Link'
        },
        {
          publisher: 'AP Fact Check',
          url: `https://apnews.com/hub/ap-fact-check?q=${encoded}`,
          title: `Associated Press Verification`,
          textualRating: 'News Agency Review'
        }
      ]
    }];
  }
};
