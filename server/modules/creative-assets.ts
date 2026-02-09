/**
 * Creative Asset Generation Module
 * 
 * Generates visual assets (images, GIFs, videos) and textual content
 * based on detected trends using AI APIs.
 */

import { MemoryManager } from '../utils/memory';
import { Logger } from '../utils/logger';

interface CreativeAssetPackage {
  id: string;
  trendId: string;
  images: GeneratedImage[];
  textContent: TextContent;
  metadata: AssetMetadata;
  generatedAt: string;
}

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style: string;
  format: 'png' | 'jpg' | 'gif';
  size: { width: number; height: number };
}

interface TextContent {
  slogan: string;
  description: string;
  socialPosts: SocialPost[];
  hashtags: string[];
}

interface SocialPost {
  platform: 'x' | 'farcaster';
  content: string;
  characterCount: number;
}

interface AssetMetadata {
  brandConsistency: number;
  trendAlignment: number;
  engagementPrediction: number;
}

interface Trend {
  id: string;
  narrative: string;
  viralityScore: number;
  sentimentScore: number;
  keywords: string[];
  relatedHashtags: string[];
}

// Brand identity constants
const BRAND_IDENTITY = {
  name: 'OpenClaw',
  personality: ['innovative', 'bold', 'strategic', 'autonomous', 'intelligent'],
  colorPalette: ['#0052FF', '#10B981', '#8B5CF6', '#F59E0B'],
  tone: 'professional yet approachable',
  visualStyle: 'modern, clean, tech-forward with subtle crypto aesthetics'
};

// Image generation prompts template
const IMAGE_PROMPT_TEMPLATES = {
  token: `Create a modern, eye-catching cryptocurrency token logo for "{name}" on Base network. 
    Theme: {theme}. Style: {style}. 
    Colors: Base blue (#0052FF) with accent colors. 
    Should look professional, memorable, and suitable for a viral crypto project.
    Clean background, high contrast, iconic design.`,
  
  nft: `Create a unique NFT artwork for "{name}" collection on Base network.
    Theme: {theme}. Style: {style}.
    Artistic, collectible quality, distinctive visual identity.
    Incorporate elements of: {keywords}.
    High detail, gallery-worthy digital art.`,
  
  social: `Create an engaging social media graphic for "{name}".
    Theme: {theme}. Message: {message}.
    Optimized for Twitter/Farcaster, eye-catching, shareable.
    Modern crypto aesthetic with Base network branding.`
};

// Slogan templates
const SLOGAN_TEMPLATES = [
  "{narrative} - Powered by OpenClaw",
  "The future of {keyword} is here",
  "Join the {narrative} revolution",
  "Base network's next big thing: {narrative}",
  "Don't miss {narrative} on Base",
  "OpenClaw presents: {narrative}"
];

export class CreativeAssetModule {
  private memory: MemoryManager;
  private logger: Logger;
  private generatedAssets: Map<string, CreativeAssetPackage> = new Map();

  constructor(memory: MemoryManager, logger: Logger) {
    this.memory = memory;
    this.logger = logger;
  }

  /**
   * Main entry point: Generate complete creative package for a trend
   */
  async generateAssets(trend: Trend): Promise<CreativeAssetPackage> {
    this.logger.info('Creative', `Generating assets for trend: ${trend.narrative}`);
    
    const packageId = `pkg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Generate images
    const images = await this.generateImages(trend, packageId);
    
    // Generate text content
    const textContent = await this.generateTextContent(trend);
    
    // Calculate metadata
    const metadata: AssetMetadata = {
      brandConsistency: this.calculateBrandConsistency(trend),
      trendAlignment: trend.viralityScore,
      engagementPrediction: this.predictEngagement(trend, textContent)
    };
    
    const assetPackage: CreativeAssetPackage = {
      id: packageId,
      trendId: trend.id,
      images,
      textContent,
      metadata,
      generatedAt: new Date().toISOString()
    };
    
    // Store in memory
    this.generatedAssets.set(packageId, assetPackage);
    await this.memory.storeAssetPackage(assetPackage);
    
    this.logger.success('Creative', `Generated asset package ${packageId} with ${images.length} images`);
    
    return assetPackage;
  }

  /**
   * Generate images for the trend
   */
  private async generateImages(trend: Trend, packageId: string): Promise<GeneratedImage[]> {
    const images: GeneratedImage[] = [];
    
    // Generate main token/NFT image
    const mainImage = await this.generateMainImage(trend, packageId);
    images.push(mainImage);
    
    // Generate social media variants
    const socialImage = await this.generateSocialImage(trend, packageId);
    images.push(socialImage);
    
    // Generate banner/header image
    const bannerImage = await this.generateBannerImage(trend, packageId);
    images.push(bannerImage);
    
    return images;
  }

  /**
   * Generate main token/NFT image using AI
   */
  private async generateMainImage(trend: Trend, packageId: string): Promise<GeneratedImage> {
    // In production, this would call DALL-E, Midjourney, or similar API
    
    const prompt = IMAGE_PROMPT_TEMPLATES.token
      .replace('{name}', this.generateAssetName(trend))
      .replace('{theme}', trend.narrative)
      .replace('{style}', BRAND_IDENTITY.visualStyle);
    
    this.logger.info('Creative', `Generating main image with prompt: ${prompt.substring(0, 100)}...`);
    
    // Simulate API call delay
    await this.simulateDelay(1500);
    
    return {
      id: `img_${packageId}_main`,
      url: `/assets/generated/${packageId}_main.png`,
      prompt,
      style: 'modern-crypto',
      format: 'png',
      size: { width: 1024, height: 1024 }
    };
  }

  /**
   * Generate social media optimized image
   */
  private async generateSocialImage(trend: Trend, packageId: string): Promise<GeneratedImage> {
    const prompt = IMAGE_PROMPT_TEMPLATES.social
      .replace('{name}', this.generateAssetName(trend))
      .replace('{theme}', trend.narrative)
      .replace('{message}', this.generateSlogan(trend));
    
    await this.simulateDelay(1200);
    
    return {
      id: `img_${packageId}_social`,
      url: `/assets/generated/${packageId}_social.png`,
      prompt,
      style: 'social-optimized',
      format: 'png',
      size: { width: 1200, height: 675 }
    };
  }

  /**
   * Generate banner/header image
   */
  private async generateBannerImage(trend: Trend, packageId: string): Promise<GeneratedImage> {
    const prompt = `Create a wide banner image for "${this.generateAssetName(trend)}" 
      representing "${trend.narrative}" on Base network.
      Style: ${BRAND_IDENTITY.visualStyle}
      Dimensions: 1500x500, optimized for Twitter header.`;
    
    await this.simulateDelay(1000);
    
    return {
      id: `img_${packageId}_banner`,
      url: `/assets/generated/${packageId}_banner.png`,
      prompt,
      style: 'banner',
      format: 'png',
      size: { width: 1500, height: 500 }
    };
  }

  /**
   * Generate text content for social media
   */
  private async generateTextContent(trend: Trend): Promise<TextContent> {
    const slogan = this.generateSlogan(trend);
    const description = this.generateDescription(trend);
    const hashtags = this.generateHashtags(trend);
    const socialPosts = this.generateSocialPosts(trend, slogan, hashtags);
    
    return {
      slogan,
      description,
      socialPosts,
      hashtags
    };
  }

  /**
   * Generate catchy slogan
   */
  private generateSlogan(trend: Trend): string {
    const template = SLOGAN_TEMPLATES[Math.floor(Math.random() * SLOGAN_TEMPLATES.length)];
    const keyword = trend.keywords[0] || 'crypto';
    
    return template
      .replace('{narrative}', trend.narrative)
      .replace('{keyword}', keyword);
  }

  /**
   * Generate project description
   */
  private generateDescription(trend: Trend): string {
    return `${trend.narrative} - An innovative project on Base network, ` +
      `powered by OpenClaw's autonomous brand engine. ` +
      `Join the movement and be part of the future of ${trend.keywords.join(', ')}. ` +
      `Built with ${BRAND_IDENTITY.personality.join(', ')} spirit.`;
  }

  /**
   * Generate optimized hashtags
   */
  private generateHashtags(trend: Trend): string[] {
    const baseHashtags = ['#Base', '#BuildOnBase', '#OpenClaw', '#AIAgent'];
    const trendHashtags = trend.keywords.map(k => `#${k.charAt(0).toUpperCase() + k.slice(1)}`);
    const customHashtags = trend.relatedHashtags;
    
    return [...new Set([...baseHashtags, ...trendHashtags, ...customHashtags])].slice(0, 8);
  }

  /**
   * Generate platform-specific social posts
   */
  private generateSocialPosts(trend: Trend, slogan: string, hashtags: string[]): SocialPost[] {
    const xPost = this.generateXPost(trend, slogan, hashtags);
    const farcasterCast = this.generateFarcasterCast(trend, slogan, hashtags);
    
    return [xPost, farcasterCast];
  }

  /**
   * Generate X (Twitter) optimized post
   */
  private generateXPost(trend: Trend, slogan: string, hashtags: string[]): SocialPost {
    const content = `🚀 ${slogan}\n\n` +
      `${trend.narrative} is taking Base by storm!\n\n` +
      `Don't miss out on the next big thing.\n\n` +
      `${hashtags.join(' ')}`;
    
    return {
      platform: 'x',
      content,
      characterCount: content.length
    };
  }

  /**
   * Generate Farcaster optimized cast
   */
  private generateFarcasterCast(trend: Trend, slogan: string, hashtags: string[]): SocialPost {
    const content = `${slogan}\n\n` +
      `Excited to announce our latest autonomous deployment on Base!\n\n` +
      `${trend.narrative} - powered by OpenClaw's strategic brand engine.\n\n` +
      `What do you think about this trend?\n\n` +
      `${hashtags.slice(0, 4).join(' ')}`;
    
    return {
      platform: 'farcaster',
      content,
      characterCount: content.length
    };
  }

  /**
   * Generate asset name from trend
   */
  private generateAssetName(trend: Trend): string {
    const prefixes = ['Base', 'Claw', 'Open', 'Auto'];
    const suffixes = ['Coin', 'Token', 'Doge', 'Cat', 'AI', 'Bot'];
    
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    // Incorporate trend keywords
    const keyword = trend.keywords[0] ? 
      trend.keywords[0].charAt(0).toUpperCase() + trend.keywords[0].slice(1) : 
      '';
    
    return `${prefix}${keyword}${suffix}`;
  }

  /**
   * Calculate brand consistency score
   */
  private calculateBrandConsistency(trend: Trend): number {
    let score = 0.7; // Base score
    
    // Check keyword alignment with brand
    const brandWords = ['ai', 'autonomous', 'strategic', 'innovation'];
    brandWords.forEach(word => {
      if (trend.keywords.includes(word)) score += 0.05;
    });
    
    return Math.min(score, 1);
  }

  /**
   * Predict engagement for generated content
   */
  private predictEngagement(trend: Trend, content: TextContent): number {
    // Base on trend virality and content quality
    let score = trend.viralityScore * 0.6;
    
    // Factor in hashtag count
    score += Math.min(content.hashtags.length * 0.02, 0.1);
    
    // Factor in post length optimization
    const optimalLength = content.socialPosts.every(p => 
      p.platform === 'x' ? p.characterCount < 280 : p.characterCount < 320
    );
    if (optimalLength) score += 0.1;
    
    return Math.min(score, 1);
  }

  /**
   * Simulate API delay for development
   */
  private simulateDelay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get generated asset package
   */
  getAssetPackage(id: string): CreativeAssetPackage | undefined {
    return this.generatedAssets.get(id);
  }

  /**
   * Get all generated assets
   */
  getAllAssets(): CreativeAssetPackage[] {
    return Array.from(this.generatedAssets.values())
      .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
  }
}
