/**
 * Financial Intelligence Layer
 * 
 * Manages treasury, tracks ROI, optimizes resource allocation,
 * and maintains public financial transparency.
 */

import { MemoryManager } from '../utils/memory';
import { Logger } from '../utils/logger';

interface TreasuryStatus {
  totalValue: number;
  availableBalance: number;
  investedAmount: number;
  ethBalance: string;
  usdcBalance: string;
}

interface PortfolioAsset {
  address: string;
  type: 'token' | 'nft';
  name: string;
  initialCost: number;
  currentValue: number;
  roi: number;
  revenue: number;
  deployedAt: string;
  status: 'active' | 'sold' | 'stopped';
}

interface FinancialDecision {
  type: 'DEPLOYMENT_APPROVED' | 'DEPLOYMENT_REJECTED' | 'REBALANCE' | 'STOP_LOSS' | 'FREQUENCY_ADJUST';
  timestamp: string;
  details: any;
  rationale: string;
}

interface DailyReport {
  date: string;
  portfolioValue: number;
  dailyChange: number;
  totalROI: number;
  activeAssets: number;
  trendsDetected: number;
  decisions: FinancialDecision[];
}

interface HealthCheck {
  healthy: boolean;
  reason?: string;
  metrics: {
    treasuryRatio: number;
    dailySpendRatio: number;
    portfolioConcentration: number;
  };
}

// Financial configuration
const FINANCIAL_CONFIG = {
  // Risk management
  MAX_DAILY_SPEND_USD: 1000,
  MAX_SINGLE_ASSET_ALLOCATION: 0.2, // 20%
  STOP_LOSS_THRESHOLD: -0.3, // -30%
  TAKE_PROFIT_THRESHOLD: 3.0, // 300%
  
  // Rebalancing
  REBALANCE_THRESHOLD: 0.25, // Rebalance if allocation deviates by 25%
  MIN_LIQUIDITY_RATIO: 0.3, // Keep at least 30% in liquid assets
  
  // Frequency adjustment
  HIGH_ROI_THRESHOLD: 0.5, // 50%
  LOW_ROI_THRESHOLD: -0.2, // -20%
  
  // Portfolio diversification
  MAX_SAME_TYPE_ALLOCATION: 0.6, // Max 60% in same asset type
};

export class FinancialIntelligenceModule {
  private memory: MemoryManager;
  private logger: Logger;
  private treasury: TreasuryStatus;
  private portfolio: Map<string, PortfolioAsset> = new Map();
  private decisions: FinancialDecision[] = [];
  private dailySpent: number = 0;
  private lastResetDate: string = '';

  constructor(memory: MemoryManager, logger: Logger) {
    this.memory = memory;
    this.logger = logger;
    
    // Initialize treasury with default values
    this.treasury = {
      totalValue: 25000,
      availableBalance: 15000,
      investedAmount: 10000,
      ethBalance: '5.0',
      usdcBalance: '5000.0'
    };
    
    this.loadFinancialData();
  }

  /**
   * Check financial health before operations
   */
  async checkHealth(): Promise<HealthCheck> {
    this.resetDailySpendIfNeeded();
    
    const metrics = {
      treasuryRatio: this.treasury.availableBalance / this.treasury.totalValue,
      dailySpendRatio: this.dailySpent / FINANCIAL_CONFIG.MAX_DAILY_SPEND_USD,
      portfolioConcentration: this.calculateConcentration()
    };
    
    // Check minimum liquidity
    if (metrics.treasuryRatio < FINANCIAL_CONFIG.MIN_LIQUIDITY_RATIO) {
      return {
        healthy: false,
        reason: `Low liquidity: ${(metrics.treasuryRatio * 100).toFixed(1)}% (min: ${FINANCIAL_CONFIG.MIN_LIQUIDITY_RATIO * 100}%)`,
        metrics
      };
    }
    
    // Check daily spend limit
    if (metrics.dailySpendRatio >= 1) {
      return {
        healthy: false,
        reason: `Daily spend limit reached: $${this.dailySpent}`,
        metrics
      };
    }
    
    // Check portfolio concentration
    if (metrics.portfolioConcentration > FINANCIAL_CONFIG.MAX_SAME_TYPE_ALLOCATION) {
      return {
        healthy: false,
        reason: `Portfolio too concentrated: ${(metrics.portfolioConcentration * 100).toFixed(1)}%`,
        metrics
      };
    }
    
    return { healthy: true, metrics };
  }

  /**
   * Record a new deployment
   */
  async recordDeployment(deployment: {
    trend: string;
    assetType: 'token' | 'nft';
    contractAddress: string;
    initialCost: number;
    timestamp: string;
  }): Promise<void> {
    const asset: PortfolioAsset = {
      address: deployment.contractAddress,
      type: deployment.assetType,
      name: deployment.trend,
      initialCost: deployment.initialCost,
      currentValue: deployment.initialCost,
      roi: 0,
      revenue: 0,
      deployedAt: deployment.timestamp,
      status: 'active'
    };
    
    this.portfolio.set(deployment.contractAddress, asset);
    this.treasury.investedAmount += deployment.initialCost;
    this.treasury.availableBalance -= deployment.initialCost;
    this.dailySpent += deployment.initialCost;
    
    await this.memory.storePortfolioAsset(asset);
    
    this.logger.info('Finance', 
      `Recorded deployment: ${deployment.contractAddress} ($${deployment.initialCost})`);
    
    // Log decision
    await this.logDecision({
      type: 'DEPLOYMENT_APPROVED',
      timestamp: deployment.timestamp,
      details: deployment,
      rationale: `Trend "${deployment.trend}" passed sentiment threshold`
    });
  }

  /**
   * Update portfolio metrics (prices, ROI)
   */
  async updatePortfolioMetrics(): Promise<void> {
    this.logger.info('Finance', 'Updating portfolio metrics...');
    
    for (const [address, asset] of this.portfolio) {
      if (asset.status !== 'active') continue;
      
      // Simulate price update (in production, fetch from DEX/API)
      const priceChange = (Math.random() - 0.3) * 0.2; // -6% to +14%
      const oldValue = asset.currentValue;
      asset.currentValue = asset.initialCost * (1 + priceChange);
      asset.roi = (asset.currentValue - asset.initialCost) / asset.initialCost;
      
      // Check stop loss
      if (asset.roi <= FINANCIAL_CONFIG.STOP_LOSS_THRESHOLD) {
        await this.triggerStopLoss(address, asset);
      }
      
      // Check take profit
      if (asset.roi >= FINANCIAL_CONFIG.TAKE_PROFIT_THRESHOLD) {
        await this.triggerTakeProfit(address, asset);
      }
      
      // Update revenue (trading fees, royalties)
      asset.revenue += (asset.currentValue - oldValue) * 0.01; // 1% fees
    }
    
    // Update total treasury
    this.updateTreasuryValue();
    
    await this.memory.savePortfolio(Array.from(this.portfolio.values()));
    
    this.logger.success('Finance', 'Portfolio metrics updated');
  }

  /**
   * Rebalance portfolio based on performance
   */
  async rebalancePortfolio(): Promise<void> {
    this.logger.info('Finance', 'Starting portfolio rebalance...');
    
    const assets = Array.from(this.portfolio.values()).filter(a => a.status === 'active');
    
    if (assets.length === 0) {
      this.logger.info('Finance', 'No active assets to rebalance');
      return;
    }
    
    // Calculate target allocations based on performance
    const totalValue = assets.reduce((sum, a) => sum + a.currentValue, 0);
    
    for (const asset of assets) {
      const currentAllocation = asset.currentValue / totalValue;
      const targetAllocation = this.calculateTargetAllocation(asset);
      
      const deviation = Math.abs(currentAllocation - targetAllocation);
      
      if (deviation > FINANCIAL_CONFIG.REBALANCE_THRESHOLD) {
        this.logger.info('Finance', 
          `Rebalancing ${asset.name}: ${(currentAllocation * 100).toFixed(1)}% -> ${(targetAllocation * 100).toFixed(1)}%`);
        
        // In production, this would execute trades
        
        await this.logDecision({
          type: 'REBALANCE',
          timestamp: new Date().toISOString(),
          details: { asset: asset.address, from: currentAllocation, to: targetAllocation },
          rationale: `Performance-based rebalancing: ROI ${(asset.roi * 100).toFixed(1)}%`
        });
      }
    }
    
    this.logger.success('Finance', 'Portfolio rebalance completed');
  }

  /**
   * Calculate ROI for an asset
   */
  calculateROI(asset: PortfolioAsset): number {
    const totalReturn = asset.currentValue + asset.revenue - asset.initialCost;
    return totalReturn / asset.initialCost;
  }

  /**
   * Get optimal asset type based on historical performance
   */
  getOptimalAssetType(): 'token' | 'nft' {
    const tokens = Array.from(this.portfolio.values()).filter(a => a.type === 'token');
    const nfts = Array.from(this.portfolio.values()).filter(a => a.type === 'nft');
    
    const tokenROI = tokens.length > 0 ? 
      tokens.reduce((sum, a) => sum + a.roi, 0) / tokens.length : 0;
    const nftROI = nfts.length > 0 ? 
      nfts.reduce((sum, a) => sum + a.roi, 0) / nfts.length : 0;
    
    return tokenROI >= nftROI ? 'token' : 'nft';
  }

  /**
   * Generate daily report
   */
  async generateReport(): Promise<DailyReport> {
    const assets = Array.from(this.portfolio.values());
    const activeAssets = assets.filter(a => a.status === 'active');
    
    const totalValue = this.treasury.availableBalance + 
      activeAssets.reduce((sum, a) => sum + a.currentValue, 0);
    
    const totalInvested = assets.reduce((sum, a) => sum + a.initialCost, 0);
    const totalRevenue = assets.reduce((sum, a) => sum + a.revenue, 0);
    const totalROI = totalInvested > 0 ? 
      (totalValue - totalInvested + totalRevenue) / totalInvested : 0;
    
    const yesterdayValue = totalValue * (1 + (Math.random() - 0.5) * 0.1);
    const dailyChange = (totalValue - yesterdayValue) / yesterdayValue;
    
    return {
      date: new Date().toISOString().split('T')[0],
      portfolioValue: totalValue,
      dailyChange,
      totalROI,
      activeAssets: activeAssets.length,
      trendsDetected: Math.floor(Math.random() * 50) + 20,
      decisions: this.decisions.slice(-10)
    };
  }

  /**
   * Log financial decision publicly
   */
  async logDecision(decision: FinancialDecision): Promise<void> {
    this.decisions.push(decision);
    await this.memory.storeDecision(decision);
    
    // In production, also post to Moltbook/onchain
    this.logger.info('Finance', 
      `Decision logged: ${decision.type} - ${decision.rationale}`);
  }

  /**
   * Get treasury status
   */
  getTreasuryStatus(): TreasuryStatus {
    return { ...this.treasury };
  }

  /**
   * Get portfolio status
   */
  getPortfolioStatus(): {
    assets: PortfolioAsset[];
    totalROI: number;
    activeCount: number;
  } {
    const assets = Array.from(this.portfolio.values());
    const activeAssets = assets.filter(a => a.status === 'active');
    
    const totalInvested = assets.reduce((sum, a) => sum + a.initialCost, 0);
    const totalValue = activeAssets.reduce((sum, a) => sum + a.currentValue, 0);
    const totalRevenue = assets.reduce((sum, a) => sum + a.revenue, 0);
    
    const totalROI = totalInvested > 0 ? 
      (totalValue - totalInvested + totalRevenue) / totalInvested : 0;
    
    return {
      assets: activeAssets,
      totalROI,
      activeCount: activeAssets.length
    };
  }

  /**
   * Get treasury balance
   */
  getTreasuryBalance(): number {
    return this.treasury.availableBalance;
  }

  // Private helper methods

  private calculateConcentration(): number {
    const assets = Array.from(this.portfolio.values()).filter(a => a.status === 'active');
    if (assets.length === 0) return 0;
    
    const totalValue = assets.reduce((sum, a) => sum + a.currentValue, 0);
    const tokensValue = assets.filter(a => a.type === 'token').reduce((sum, a) => sum + a.currentValue, 0);
    
    return tokensValue / totalValue;
  }

  private calculateTargetAllocation(asset: PortfolioAsset): number {
    // Higher ROI assets get higher allocation
    const baseAllocation = 1 / this.portfolio.size;
    const roiMultiplier = 1 + asset.roi;
    
    return Math.min(baseAllocation * roiMultiplier, FINANCIAL_CONFIG.MAX_SINGLE_ASSET_ALLOCATION);
  }

  private async triggerStopLoss(address: string, asset: PortfolioAsset): Promise<void> {
    this.logger.warn('Finance', `Stop loss triggered for ${asset.name} at ${(asset.roi * 100).toFixed(1)}%`);
    
    asset.status = 'stopped';
    
    await this.logDecision({
      type: 'STOP_LOSS',
      timestamp: new Date().toISOString(),
      details: { asset: address, roi: asset.roi },
      rationale: `Stop loss triggered at ${(FINANCIAL_CONFIG.STOP_LOSS_THRESHOLD * 100).toFixed(0)}%`
    });
  }

  private async triggerTakeProfit(address: string, asset: PortfolioAsset): Promise<void> {
    this.logger.info('Finance', `Take profit triggered for ${asset.name} at ${(asset.roi * 100).toFixed(1)}%`);
    
    // In production, this would execute sell
    
    await this.logDecision({
      type: 'REBALANCE',
      timestamp: new Date().toISOString(),
      details: { asset: address, roi: asset.roi },
      rationale: `Take profit triggered at ${(FINANCIAL_CONFIG.TAKE_PROFIT_THRESHOLD * 100).toFixed(0)}%`
    });
  }

  private updateTreasuryValue(): void {
    const activeAssets = Array.from(this.portfolio.values()).filter(a => a.status === 'active');
    const portfolioValue = activeAssets.reduce((sum, a) => sum + a.currentValue, 0);
    
    this.treasury.totalValue = this.treasury.availableBalance + portfolioValue;
  }

  private resetDailySpendIfNeeded(): void {
    const today = new Date().toISOString().split('T')[0];
    if (this.lastResetDate !== today) {
      this.dailySpent = 0;
      this.lastResetDate = today;
    }
  }

  private async loadFinancialData(): Promise<void> {
    const portfolio = await this.memory.getPortfolio();
    portfolio.forEach(asset => {
      this.portfolio.set(asset.address, asset);
    });
    
    const decisions = await this.memory.getDecisions();
    this.decisions = decisions;
  }
}
