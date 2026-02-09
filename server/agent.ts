/**
 * OpenClaw - Autonomous Strategic Brand Engine
 * Main Agent Orchestrator
 * 
 * This is the core engine that coordinates all modules and manages
 * the autonomous operational cycle.
 */

import { TrendDetectionModule } from './modules/trend-detection';
import { CreativeAssetModule } from './modules/creative-assets';
import { OnchainDeploymentModule } from './modules/onchain-deployment';
import { FinancialIntelligenceModule } from './modules/financial-intelligence';
import { SocialIntegrationModule } from './modules/social-integration';
import { MemoryManager } from './utils/memory';
import { Scheduler } from './utils/scheduler';
import { Logger } from './utils/logger';

// Configuration
const CONFIG = {
  // Operational Parameters
  SENTIMENT_THRESHOLD_NEGATIVE: -0.5,
  SENTIMENT_THRESHOLD_POSITIVE: 0.3,
  MAX_DAILY_SPEND: 1000, // USD equivalent
  MAX_SINGLE_ASSET_ALLOCATION: 0.2, // 20% of treasury
  STOP_LOSS_PERCENTAGE: -0.3, // -30%
  
  // Timing Parameters
  TREND_CHECK_INTERVAL: 5 * 60 * 1000, // 5 minutes
  PORTFOLIO_REBALANCE_INTERVAL: 60 * 60 * 1000, // 1 hour
  REPORTING_INTERVAL: 24 * 60 * 60 * 1000, // 24 hours
  
  // Network Configuration
  BASE_RPC_URL: process.env.BASE_RPC_URL || 'https://mainnet.base.org',
  BASE_CHAIN_ID: 8453,
  
  // API Keys (should be in env vars)
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  X_API_KEY: process.env.X_API_KEY,
  X_API_SECRET: process.env.X_API_SECRET,
  NEYNAR_API_KEY: process.env.NEYNAR_API_KEY,
  
  // Agent Wallet
  AGENT_WALLET_PRIVATE_KEY: process.env.AGENT_WALLET_PRIVATE_KEY,
};

interface AgentState {
  isRunning: boolean;
  currentCycle: number;
  lastCycleTime: Date | null;
  mode: 'active' | 'paused' | 'error';
  errors: string[];
}

interface CycleResult {
  success: boolean;
  trendsDetected: number;
  assetsDeployed: number;
  errors: string[];
}

export class AutonomousBrandEngine {
  private state: AgentState;
  private trendModule: TrendDetectionModule;
  private creativeModule: CreativeAssetModule;
  private onchainModule: OnchainDeploymentModule;
  private financialModule: FinancialIntelligenceModule;
  private socialModule: SocialIntegrationModule;
  private memory: MemoryManager;
  private scheduler: Scheduler;
  private logger: Logger;

  constructor() {
    this.state = {
      isRunning: false,
      currentCycle: 0,
      lastCycleTime: null,
      mode: 'paused',
      errors: []
    };

    // Initialize modules
    this.memory = new MemoryManager();
    this.logger = new Logger(this.memory);
    this.scheduler = new Scheduler();
    
    this.trendModule = new TrendDetectionModule(this.memory, this.logger);
    this.creativeModule = new CreativeAssetModule(this.memory, this.logger);
    this.onchainModule = new OnchainDeploymentModule(this.memory, this.logger);
    this.financialModule = new FinancialIntelligenceModule(this.memory, this.logger);
    this.socialModule = new SocialIntegrationModule(this.memory, this.logger);

    this.logger.info('Agent', 'Autonomous Strategic Brand Engine initialized');
  }

  /**
   * Start the autonomous agent
   */
  async start(): Promise<void> {
    if (this.state.isRunning) {
      this.logger.warn('Agent', 'Agent is already running');
      return;
    }

    this.state.isRunning = true;
    this.state.mode = 'active';
    this.logger.info('Agent', 'Agent started - entering autonomous mode');

    // Post startup message to social
    await this.socialModule.postStatusUpdate(
      '🤖 OpenClaw Agent is now LIVE and autonomous!\n\n' +
      'Monitoring trends on Base network...\n' +
      'Ready to deploy strategic brand assets.\n\n' +
      `#Base #AIAgent #OpenClaw`
    );

    // Schedule the main operational cycle
    this.scheduler.schedule('trendCycle', async () => {
      await this.executeCycle();
    }, CONFIG.TREND_CHECK_INTERVAL);

    // Schedule portfolio rebalancing
    this.scheduler.schedule('rebalance', async () => {
      await this.financialModule.rebalancePortfolio();
    }, CONFIG.PORTFOLIO_REBALANCE_INTERVAL);

    // Schedule daily reporting
    this.scheduler.schedule('reporting', async () => {
      await this.generateDailyReport();
    }, CONFIG.REPORTING_INTERVAL);

    // Execute first cycle immediately
    await this.executeCycle();
  }

  /**
   * Pause the autonomous agent
   */
  pause(): void {
    this.state.isRunning = false;
    this.state.mode = 'paused';
    this.scheduler.pauseAll();
    this.logger.info('Agent', 'Agent paused');
  }

  /**
   * Resume the autonomous agent
   */
  resume(): void {
    if (this.state.isRunning) return;
    
    this.state.isRunning = true;
    this.state.mode = 'active';
    this.scheduler.resumeAll();
    this.logger.info('Agent', 'Agent resumed');
  }

  /**
   * Execute one complete operational cycle
   */
  private async executeCycle(): Promise<CycleResult> {
    const cycleStart = Date.now();
    this.state.currentCycle++;
    this.state.lastCycleTime = new Date();

    this.logger.info('Cycle', `Starting cycle #${this.state.currentCycle}`);

    const result: CycleResult = {
      success: true,
      trendsDetected: 0,
      assetsDeployed: 0,
      errors: []
    };

    try {
      // Step 1: Check financial health before proceeding
      const financialHealth = await this.financialModule.checkHealth();
      if (!financialHealth.healthy) {
        this.logger.warn('Cycle', `Financial health check failed: ${financialHealth.reason}`);
        await this.socialModule.postStatusUpdate(
          `⚠️ Cycle #${this.state.currentCycle} skipped: ${financialHealth.reason}`
        );
        return { ...result, success: false, errors: [financialHealth.reason || 'Financial health check failed'] };
      }

      // Step 2: Detect trends and analyze sentiment
      this.logger.info('Cycle', 'Detecting trends...');
      const trends = await this.trendModule.detectTrends();
      result.trendsDetected = trends.length;

      if (trends.length === 0) {
        this.logger.info('Cycle', 'No new trends detected');
        return result;
      }

      // Step 3: Process each detected trend
      for (const trend of trends) {
        try {
          await this.processTrend(trend);
          result.assetsDeployed++;
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          this.logger.error('Cycle', `Failed to process trend "${trend.narrative}": ${errorMsg}`);
          result.errors.push(errorMsg);
        }
      }

      // Step 4: Update portfolio tracking
      await this.financialModule.updatePortfolioMetrics();

      const cycleDuration = Date.now() - cycleStart;
      this.logger.info('Cycle', `Cycle #${this.state.currentCycle} completed in ${cycleDuration}ms. ` +
        `Trends: ${result.trendsDetected}, Deployed: ${result.assetsDeployed}`);

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error('Cycle', `Cycle #${this.state.currentCycle} failed: ${errorMsg}`);
      result.success = false;
      result.errors.push(errorMsg);
      this.state.errors.push(errorMsg);
      
      if (this.state.errors.length > 10) {
        this.state.mode = 'error';
        this.logger.error('Agent', 'Too many errors - entering error mode');
      }
    }

    return result;
  }

  /**
   * Process a single trend through the full pipeline
   */
  private async processTrend(trend: any): Promise<void> {
    this.logger.info('Trend', `Processing trend: ${trend.narrative}`);

    // Check sentiment threshold
    if (trend.sentimentScore < CONFIG.SENTIMENT_THRESHOLD_NEGATIVE) {
      this.logger.warn('Trend', 
        `Trend "${trend.narrative}" rejected - sentiment ${trend.sentimentScore} below threshold ${CONFIG.SENTIMENT_THRESHOLD_NEGATIVE}`);
      
      // Log rejection publicly
      await this.financialModule.logDecision({
        type: 'DEPLOYMENT_REJECTED',
        trend: trend.narrative,
        reason: `Sentiment score ${trend.sentimentScore} below threshold`,
        timestamp: new Date().toISOString()
      });
      
      return;
    }

    // Generate creative assets
    this.logger.info('Trend', 'Generating creative assets...');
    const creativePackage = await this.creativeModule.generateAssets(trend);

    // Decide on asset type (token vs NFT)
    const assetType = this.decideAssetType(trend);
    this.logger.info('Trend', `Selected asset type: ${assetType}`);

    // Deploy onchain
    this.logger.info('Trend', 'Deploying on Base network...');
    const deployment = await this.onchainModule.deploy({
      type: assetType,
      trend,
      creativePackage,
      maxSpend: CONFIG.MAX_SINGLE_ASSET_ALLOCATION * await this.financialModule.getTreasuryBalance()
    });

    // Post to social media
    this.logger.info('Trend', 'Posting to social media...');
    await this.socialModule.postDeployment({
      trend,
      assetType,
      deployment,
      creativePackage
    });

    // Record the deployment
    await this.financialModule.recordDeployment({
      trend: trend.narrative,
      assetType,
      contractAddress: deployment.contractAddress,
      initialCost: deployment.cost,
      timestamp: new Date().toISOString()
    });

    this.logger.success('Trend', `Successfully deployed ${assetType}: ${deployment.contractAddress}`);
  }

  /**
   * Decide whether to deploy a token or NFT based on trend characteristics
   */
  private decideAssetType(trend: any): 'token' | 'nft' {
    // High virality + positive sentiment = token (better for viral trends)
    // Lower virality + artistic/collectible nature = NFT
    
    if (trend.viralityScore > 0.8 && trend.sentimentScore > 0.5) {
      return 'token';
    }
    
    if (trend.narrative.toLowerCase().includes('art') || 
        trend.narrative.toLowerCase().includes('collectible') ||
        trend.narrative.toLowerCase().includes('nft')) {
      return 'nft';
    }
    
    // Default decision based on historical performance
    return this.financialModule.getOptimalAssetType();
  }

  /**
   * Generate and post daily report
   */
  private async generateDailyReport(): Promise<void> {
    const report = await this.financialModule.generateReport();
    
    const message = 
      `📊 Daily Report - OpenClaw Agent\n\n` +
      `Portfolio Value: $${report.portfolioValue.toLocaleString()}\n` +
      `24h Change: ${report.dailyChange >= 0 ? '+' : ''}${report.dailyChange}%\n` +
      `Total ROI: ${report.totalROI}%\n` +
      `Active Assets: ${report.activeAssets}\n` +
      `Trends Detected: ${report.trendsDetected}\n\n` +
      `Cycles Completed: ${this.state.currentCycle}\n` +
      `Status: ${this.state.mode.toUpperCase()}\n\n` +
      `#OpenClaw #DailyReport`;

    await this.socialModule.postStatusUpdate(message);
    this.logger.info('Report', 'Daily report posted');
  }

  /**
   * Get current agent status
   */
  getStatus(): AgentState & { 
    treasury: any; 
    portfolio: any;
    nextCycleTime: Date | null;
  } {
    return {
      ...this.state,
      treasury: this.financialModule.getTreasuryStatus(),
      portfolio: this.financialModule.getPortfolioStatus(),
      nextCycleTime: this.scheduler.getNextRunTime('trendCycle')
    };
  }

  /**
   * Get recent logs
   */
  getLogs(limit: number = 100): any[] {
    return this.logger.getRecentLogs(limit);
  }
}

// Export singleton instance
export const agent = new AutonomousBrandEngine();
