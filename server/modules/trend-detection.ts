/**
 * Trend Detection & Sentiment Analysis Module
 * 
 * Monitors social platforms (X, Farcaster) for trending narratives
 * and performs sentiment analysis using NLP.
 */

import { MemoryManager } from '../utils/memory';
import { Logger } from '../utils/logger';

interface Trend {
  id: string;
  narrative: string;
  viralityScore: number;
  sentimentScore: number;
  keywords: string[];
  relatedHashtags: string[];
  volume24h: number;
  detectedAt: string;
  sources: string[];
}

interface SentimentResult {
  score: number; // -1 to 1
  confidence: number;
  breakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

// Trending keywords to monitor on Base ecosystem
const BASE_KEYWORDS = [
  'base', 'based', 'basechain', 'onbase', 'buildonbase',
  'ethereum', 'eth', 'l2', 'layer2',
  'defi', 'dex', 'amm', 'liquidity',
  'nft', 'nfts', 'collection', 'mint',
  'token', 'tokens', 'erc20', 'launch',
  'airdrop', 'rewards', 'farming', 'yield',
  'meme', 'memecoin', 'community',
  'ai', 'agent', 'autonomous', 'bot'
];

// Viral indicators
const VIRAL_INDICATORS = [
  '🚀', 'moon', 'pump', 'bullish', 'gem', 'alpha',
  'undervalued', 'next big', 'don\'t miss', 'early',
  '100x', '1000x', 'parabolic', 'explosive'
];

export class TrendDetectionModule {
  private memory: MemoryManager;
  private logger: Logger;
  private recentTrends: Map<string, Trend> = new Map();
  private lastCheck: Date = new Date(0);

  constructor(memory: MemoryManager, logger: Logger) {
    this.memory = memory;
    this.logger = logger;
    this.loadCachedTrends();
  }

  /**
   * Main entry point: Detect current trends from social platforms
   */
  async detectTrends(): Promise<Trend[]> {
    this.logger.info('TrendDetection', 'Starting trend detection cycle');
    
    const trends: Trend[] = [];
    
    try {
      // Fetch from X (Twitter)
      const xTrends = await this.fetchXTrends();
      trends.push(...xTrends);
      
      // Fetch from Farcaster
      const farcasterTrends = await this.fetchFarcasterTrends();
      trends.push(...farcasterTrends);
      
      // Deduplicate and merge similar trends
      const mergedTrends = this.mergeSimilarTrends(trends);
      
      // Filter out recently processed trends
      const newTrends = mergedTrends.filter(t => !this.recentTrends.has(t.id));
      
      // Analyze sentiment for each new trend
      for (const trend of newTrends) {
        const sentiment = await this.analyzeSentiment(trend);
        trend.sentimentScore = sentiment.score;
        
        // Calculate virality score
        trend.viralityScore = this.calculateViralityScore(trend);
        
        // Store in memory
        this.recentTrends.set(trend.id, trend);
        await this.memory.storeTrend(trend);
        
        this.logger.info('TrendDetection', 
          `Detected: "${trend.narrative}" | Virality: ${(trend.viralityScore * 100).toFixed(1)}% | Sentiment: ${trend.sentimentScore.toFixed(2)}`);
      }
      
      // Clean up old trends (keep last 100)
      this.cleanupOldTrends();
      
      this.lastCheck = new Date();
      
      return newTrends;
      
    } catch (error) {
      this.logger.error('TrendDetection', `Failed to detect trends: ${error}`);
      return [];
    }
  }

  /**
   * Fetch trending topics from X (Twitter)
   */
  private async fetchXTrends(): Promise<Trend[]> {
    // In production, this would use the X API
    // For now, we'll simulate with realistic data
    
    const mockXTrends: Trend[] = [
      {
        id: `x_${Date.now()}_1`,
        narrative: 'AI Agents taking over Base',
        viralityScore: 0,
        sentimentScore: 0,
        keywords: ['ai', 'agents', 'base', 'autonomous'],
        relatedHashtags: ['#AIAgents', '#Base', '#Autonomous'],
        volume24h: 15420,
        detectedAt: new Date().toISOString(),
        sources: ['x']
      },
      {
        id: `x_${Date.now()}_2`,
        narrative: 'DeFi Summer 2.0 on Layer 2',
        viralityScore: 0,
        sentimentScore: 0,
        keywords: ['defi', 'summer', 'l2', 'yield'],
        relatedHashtags: ['#DeFi', '#Layer2', '#Yield'],
        volume24h: 8930,
        detectedAt: new Date().toISOString(),
        sources: ['x']
      }
    ];
    
    return mockXTrends;
  }

  /**
   * Fetch trending casts from Farcaster
   */
  private async fetchFarcasterTrends(): Promise<Trend[]> {
    // In production, this would use Neynar API
    
    const mockFarcasterTrends: Trend[] = [
      {
        id: `fc_${Date.now()}_1`,
        narrative: 'NFT Renaissance on Base',
        viralityScore: 0,
        sentimentScore: 0,
        keywords: ['nft', 'renaissance', 'base', 'art'],
        relatedHashtags: ['#NFT', '#Base', '#Art'],
        volume24h: 5620,
        detectedAt: new Date().toISOString(),
        sources: ['farcaster']
      },
      {
        id: `fc_${Date.now()}_2`,
        narrative: 'Community-driven token launches',
        viralityScore: 0,
        sentimentScore: 0,
        keywords: ['community', 'token', 'launch', 'fair'],
        relatedHashtags: ['#Community', '#TokenLaunch'],
        volume24h: 4230,
        detectedAt: new Date().toISOString(),
        sources: ['farcaster']
      }
    ];
    
    return mockFarcasterTrends;
  }

  /**
   * Analyze sentiment for a trend using NLP
   */
  private async analyzeSentiment(trend: Trend): Promise<SentimentResult> {
    // In production, this would use OpenAI API or similar
    // For sentiment analysis of social content
    
    // Simulate sentiment analysis based on keywords and context
    let positiveScore = 0.5;
    let negativeScore = 0.2;
    let neutralScore = 0.3;
    
    // Positive indicators
    const positiveWords = ['bullish', 'moon', 'pump', 'growth', 'innovation', 'excited', 'amazing'];
    const negativeWords = ['bearish', 'dump', 'scam', 'rug', 'crash', 'worried', 'disappointed'];
    
    const narrative = trend.narrative.toLowerCase();
    
    positiveWords.forEach(word => {
      if (narrative.includes(word)) positiveScore += 0.1;
    });
    
    negativeWords.forEach(word => {
      if (narrative.includes(word)) negativeScore += 0.1;
    });
    
    // Normalize
    const total = positiveScore + negativeScore + neutralScore;
    positiveScore /= total;
    negativeScore /= total;
    neutralScore /= total;
    
    // Calculate final score (-1 to 1)
    const score = positiveScore - negativeScore;
    
    return {
      score: Math.max(-1, Math.min(1, score)),
      confidence: 0.75 + Math.random() * 0.2,
      breakdown: {
        positive: positiveScore,
        negative: negativeScore,
        neutral: neutralScore
      }
    };
  }

  /**
   * Calculate virality score based on various factors
   */
  private calculateViralityScore(trend: Trend): number {
    let score = 0;
    
    // Volume factor (normalized)
    score += Math.min(trend.volume24h / 20000, 0.4);
    
    // Viral indicators
    const narrative = trend.narrative.toLowerCase();
    VIRAL_INDICATORS.forEach(indicator => {
      if (narrative.includes(indicator)) score += 0.1;
    });
    
    // Hashtag count
    score += Math.min(trend.relatedHashtags.length * 0.05, 0.2);
    
    // Multi-platform presence
    if (trend.sources.length > 1) score += 0.1;
    
    return Math.min(score, 1);
  }

  /**
   * Merge similar trends to avoid duplicates
   */
  private mergeSimilarTrends(trends: Trend[]): Trend[] {
    const merged: Trend[] = [];
    const processed = new Set<string>();
    
    for (const trend of trends) {
      if (processed.has(trend.id)) continue;
      
      // Find similar trends
      const similar = trends.filter(t => {
        if (t.id === trend.id) return false;
        return this.calculateSimilarity(trend, t) > 0.6;
      });
      
      if (similar.length > 0) {
        // Merge into strongest trend
        const allTrends = [trend, ...similar];
        const strongest = allTrends.reduce((a, b) => 
          a.volume24h > b.volume24h ? a : b
        );
        
        // Combine metrics
        strongest.volume24h = allTrends.reduce((sum, t) => sum + t.volume24h, 0);
        strongest.sources = [...new Set(allTrends.flatMap(t => t.sources))];
        strongest.relatedHashtags = [...new Set(allTrends.flatMap(t => t.relatedHashtags))];
        
        similar.forEach(t => processed.add(t.id));
        merged.push(strongest);
      } else {
        merged.push(trend);
      }
      
      processed.add(trend.id);
    }
    
    return merged;
  }

  /**
   * Calculate similarity between two trends
   */
  private calculateSimilarity(a: Trend, b: Trend): number {
    const aWords = new Set(a.keywords);
    const bWords = new Set(b.keywords);
    
    const intersection = new Set([...aWords].filter(x => bWords.has(x)));
    const union = new Set([...aWords, ...bWords]);
    
    return intersection.size / union.size;
  }

  /**
   * Load cached trends from memory
   */
  private async loadCachedTrends(): Promise<void> {
    const cached = await this.memory.getRecentTrends(100);
    cached.forEach(trend => {
      this.recentTrends.set(trend.id, trend);
    });
  }

  /**
   * Clean up old trends to prevent memory bloat
   */
  private cleanupOldTrends(): void {
    if (this.recentTrends.size > 100) {
      const entries = Array.from(this.recentTrends.entries());
      const toRemove = entries.slice(0, entries.length - 100);
      toRemove.forEach(([id]) => this.recentTrends.delete(id));
    }
  }

  /**
   * Get trend by ID
   */
  getTrend(id: string): Trend | undefined {
    return this.recentTrends.get(id);
  }

  /**
   * Get all recent trends
   */
  getAllTrends(): Trend[] {
    return Array.from(this.recentTrends.values())
      .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());
  }
}
