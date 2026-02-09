/**
 * Persistent Memory Manager
 * 
 * Stores all agent data in Markdown files for long-term memory
 * and knowledge persistence across sessions.
 */

import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export class MemoryManager {
  private trendsFile: string;
  private assetsFile: string;
  private deploymentsFile: string;
  private portfolioFile: string;
  private decisionsFile: string;
  private logsFile: string;
  private socialFile: string;
  private configFile: string;

  constructor() {
    this.trendsFile = path.join(DATA_DIR, 'trends.md');
    this.assetsFile = path.join(DATA_DIR, 'creative-assets.md');
    this.deploymentsFile = path.join(DATA_DIR, 'deployments.md');
    this.portfolioFile = path.join(DATA_DIR, 'portfolio.md');
    this.decisionsFile = path.join(DATA_DIR, 'decisions.md');
    this.logsFile = path.join(DATA_DIR, 'logs.md');
    this.socialFile = path.join(DATA_DIR, 'social-posts.md');
    this.configFile = path.join(DATA_DIR, 'config.md');
    
    this.initializeFiles();
  }

  private initializeFiles(): void {
    const files = [
      { path: this.trendsFile, header: '# Trend Reports\n\n' },
      { path: this.assetsFile, header: '# Creative Asset Packages\n\n' },
      { path: this.deploymentsFile, header: '# Onchain Deployments\n\n' },
      { path: this.portfolioFile, header: '# Portfolio Tracking\n\n' },
      { path: this.decisionsFile, header: '# Financial Decisions\n\n' },
      { path: this.logsFile, header: '# System Logs\n\n' },
      { path: this.socialFile, header: '# Social Media Posts\n\n' },
      { path: this.configFile, header: '# Agent Configuration\n\n' }
    ];

    for (const file of files) {
      if (!fs.existsSync(file.path)) {
        fs.writeFileSync(file.path, file.header);
      }
    }
  }

  // Trend Storage
  async storeTrend(trend: any): Promise<void> {
    const entry = this.formatTrendEntry(trend);
    await this.appendToFile(this.trendsFile, entry);
  }

  async getRecentTrends(limit: number = 100): Promise<any[]> {
    const content = fs.readFileSync(this.trendsFile, 'utf-8');
    const trends = this.parseTrendEntries(content);
    return trends.slice(-limit);
  }

  // Asset Package Storage
  async storeAssetPackage(assetPackage: any): Promise<void> {
    const entry = this.formatAssetEntry(assetPackage);
    await this.appendToFile(this.assetsFile, entry);
  }

  // Deployment Storage
  async storeDeployment(deployment: any): Promise<void> {
    const entry = this.formatDeploymentEntry(deployment);
    await this.appendToFile(this.deploymentsFile, entry);
  }

  async getDeployments(): Promise<any[]> {
    const content = fs.readFileSync(this.deploymentsFile, 'utf-8');
    return this.parseDeploymentEntries(content);
  }

  // Portfolio Storage
  async storePortfolioAsset(asset: any): Promise<void> {
    const entry = this.formatPortfolioEntry(asset);
    await this.appendToFile(this.portfolioFile, entry);
  }

  async savePortfolio(assets: any[]): Promise<void> {
    const header = '# Portfolio Tracking\n\n';
    const content = assets.map(a => this.formatPortfolioEntry(a)).join('');
    fs.writeFileSync(this.portfolioFile, header + content);
  }

  async getPortfolio(): Promise<any[]> {
    const content = fs.readFileSync(this.portfolioFile, 'utf-8');
    return this.parsePortfolioEntries(content);
  }

  // Decision Storage
  async storeDecision(decision: any): Promise<void> {
    const entry = this.formatDecisionEntry(decision);
    await this.appendToFile(this.decisionsFile, entry);
  }

  async getDecisions(): Promise<any[]> {
    const content = fs.readFileSync(this.decisionsFile, 'utf-8');
    return this.parseDecisionEntries(content);
  }

  // Log Storage
  async storeLog(log: any): Promise<void> {
    const entry = this.formatLogEntry(log);
    await this.appendToFile(this.logsFile, entry);
  }

  async getLogs(limit: number = 1000): Promise<any[]> {
    const content = fs.readFileSync(this.logsFile, 'utf-8');
    const logs = this.parseLogEntries(content);
    return logs.slice(-limit);
  }

  // Social Post Storage
  async storeSocialPost(post: any): Promise<void> {
    const entry = this.formatSocialEntry(post);
    await this.appendToFile(this.socialFile, entry);
  }

  async getSocialPosts(): Promise<any[]> {
    const content = fs.readFileSync(this.socialFile, 'utf-8');
    return this.parseSocialEntries(content);
  }

  // Configuration Storage
  async saveConfig(config: any): Promise<void> {
    const entry = `## Config - ${new Date().toISOString()}\n\n` +
      '```json\n' +
      JSON.stringify(config, null, 2) +
      '\n```\n\n';
    fs.writeFileSync(this.configFile, '# Agent Configuration\n\n' + entry);
  }

  async getConfig(): Promise<any> {
    const content = fs.readFileSync(this.configFile, 'utf-8');
    // Parse the latest config
    const match = content.match(/```json\n([\s\S]*?)\n```/);
    if (match) {
      return JSON.parse(match[1]);
    }
    return {};
  }

  // Private helper methods

  private async appendToFile(filePath: string, content: string): Promise<void> {
    fs.appendFileSync(filePath, content);
  }

  private formatTrendEntry(trend: any): string {
    return `## Trend: ${trend.narrative}\n\n` +
      `- **ID**: ${trend.id}\n` +
      `- **Detected At**: ${trend.detectedAt}\n` +
      `- **Virality Score**: ${(trend.viralityScore * 100).toFixed(1)}%\n` +
      `- **Sentiment Score**: ${trend.sentimentScore.toFixed(3)}\n` +
      `- **Keywords**: ${trend.keywords?.join(', ')}\n` +
      `- **Sources**: ${trend.sources?.join(', ')}\n` +
      `- **Volume (24h)**: ${trend.volume24h?.toLocaleString()}\n\n` +
      '---\n\n';
  }

  private formatAssetEntry(asset: any): string {
    return `## Asset Package: ${asset.id}\n\n` +
      `- **Trend ID**: ${asset.trendId}\n` +
      `- **Generated At**: ${asset.generatedAt}\n` +
      `- **Images**: ${asset.images?.length}\n` +
      `- **Slogan**: "${asset.textContent?.slogan}"\n` +
      `- **Brand Consistency**: ${(asset.metadata?.brandConsistency * 100).toFixed(1)}%\n` +
      `- **Engagement Prediction**: ${(asset.metadata?.engagementPrediction * 100).toFixed(1)}%\n\n` +
      '---\n\n';
  }

  private formatDeploymentEntry(deployment: any): string {
    return `## Deployment: ${deployment.contractAddress}\n\n` +
      `- **Transaction Hash**: ${deployment.transactionHash}\n` +
      `- **Timestamp**: ${deployment.timestamp}\n` +
      `- **Type**: ${deployment.tokenId ? 'NFT' : 'Token'}\n` +
      `- **Cost**: ${deployment.cost} ETH\n` +
      `- **Gas Used**: ${deployment.gasUsed}\n` +
      `- **Market Link**: ${deployment.marketLink}\n\n` +
      '---\n\n';
  }

  private formatPortfolioEntry(asset: any): string {
    return `## Asset: ${asset.name}\n\n` +
      `- **Address**: ${asset.address}\n` +
      `- **Type**: ${asset.type}\n` +
      `- **Status**: ${asset.status}\n` +
      `- **Deployed At**: ${asset.deployedAt}\n` +
      `- **Initial Cost**: $${asset.initialCost}\n` +
      `- **Current Value**: $${asset.currentValue}\n` +
      `- **ROI**: ${(asset.roi * 100).toFixed(2)}%\n` +
      `- **Revenue**: $${asset.revenue}\n\n` +
      '---\n\n';
  }

  private formatDecisionEntry(decision: any): string {
    return `## Decision: ${decision.type}\n\n` +
      `- **Timestamp**: ${decision.timestamp}\n` +
      `- **Rationale**: ${decision.rationale}\n` +
      `- **Details**:\n` +
      '```json\n' +
      JSON.stringify(decision.details, null, 2) +
      '\n```\n\n' +
      '---\n\n';
  }

  private formatLogEntry(log: any): string {
    return `- **[${log.timestamp}] ${log.level}** (${log.module}): ${log.message}\n`;
  }

  private formatSocialEntry(post: any): string {
    return `## Post: ${post.id}\n\n` +
      `- **Platform**: ${post.platform}\n` +
      `- **Timestamp**: ${post.timestamp}\n` +
      `- **Related Asset**: ${post.relatedAsset || 'N/A'}\n` +
      `- **Content**:\n\n${post.content}\n\n` +
      `- **Engagement**: ${JSON.stringify(post.engagement)}\n\n` +
      '---\n\n';
  }

  private parseTrendEntries(content: string): any[] {
    const entries = content.split('---').filter(e => e.trim());
    return entries.map(entry => {
      const lines = entry.trim().split('\n');
      const narrative = lines[0]?.replace('## Trend: ', '') || '';
      return { narrative };
    }).filter(e => e.narrative);
  }

  private parseDeploymentEntries(content: string): any[] {
    const entries = content.split('---').filter(e => e.trim());
    return entries.map(entry => {
      const match = entry.match(/## Deployment: (0x[a-fA-F0-9]+)/);
      return match ? { contractAddress: match[1] } : null;
    }).filter(Boolean);
  }

  private parsePortfolioEntries(content: string): any[] {
    const entries = content.split('---').filter(e => e.trim());
    return entries.map(entry => {
      const nameMatch = entry.match(/## Asset: (.+)/);
      const addressMatch = entry.match(/\*\*Address\*\*: (.+)/);
      return nameMatch ? {
        name: nameMatch[1],
        address: addressMatch?.[1] || ''
      } : null;
    }).filter(Boolean);
  }

  private parseDecisionEntries(content: string): any[] {
    const entries = content.split('---').filter(e => e.trim());
    return entries.map(entry => {
      const typeMatch = entry.match(/## Decision: (.+)/);
      return typeMatch ? { type: typeMatch[1] } : null;
    }).filter(Boolean);
  }

  private parseLogEntries(content: string): any[] {
    const lines = content.split('\n').filter(l => l.trim());
    return lines.map(line => {
      const match = line.match(/\*\*\[(.+?)\] (.+?)\*\* \((.+?)\): (.+)/);
      return match ? {
        timestamp: match[1],
        level: match[2],
        module: match[3],
        message: match[4]
      } : null;
    }).filter(Boolean);
  }

  private parseSocialEntries(content: string): any[] {
    const entries = content.split('---').filter(e => e.trim());
    return entries.map(entry => {
      const idMatch = entry.match(/## Post: (.+)/);
      return idMatch ? { id: idMatch[1] } : null;
    }).filter(Boolean);
  }
}
