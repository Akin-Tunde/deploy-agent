/**
 * OpenClaw API Server
 * 
 * Express server providing REST API endpoints for the admin dashboard
 * and agent control interface.
 */

import express from 'express';
import cors from 'cors';
import { agent } from './agent';
import { MemoryManager } from './utils/memory';
import { Logger } from './utils/logger';

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize utilities
const memory = new MemoryManager();
const logger = new Logger(memory);

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  logger.info('API', `${req.method} ${req.path}`);
  next();
});

// ===== AGENT CONTROL ENDPOINTS =====

// Get agent status
app.get('/api/agent/status', (req, res) => {
  try {
    const status = agent.getStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    logger.error('API', 'Failed to get agent status', error);
    res.status(500).json({ success: false, error: 'Failed to get status' });
  }
});

// Start agent
app.post('/api/agent/start', async (req, res) => {
  try {
    await agent.start();
    res.json({
      success: true,
      message: 'Agent started successfully'
    });
  } catch (error) {
    logger.error('API', 'Failed to start agent', error);
    res.status(500).json({ success: false, error: 'Failed to start agent' });
  }
});

// Pause agent
app.post('/api/agent/pause', (req, res) => {
  try {
    agent.pause();
    res.json({
      success: true,
      message: 'Agent paused'
    });
  } catch (error) {
    logger.error('API', 'Failed to pause agent', error);
    res.status(500).json({ success: false, error: 'Failed to pause agent' });
  }
});

// Resume agent
app.post('/api/agent/resume', (req, res) => {
  try {
    agent.resume();
    res.json({
      success: true,
      message: 'Agent resumed'
    });
  } catch (error) {
    logger.error('API', 'Failed to resume agent', error);
    res.status(500).json({ success: false, error: 'Failed to resume agent' });
  }
});

// ===== TRENDS ENDPOINTS =====

// Get detected trends
app.get('/api/trends', async (req, res) => {
  try {
    const trends = await memory.getRecentTrends(100);
    res.json({
      success: true,
      data: trends
    });
  } catch (error) {
    logger.error('API', 'Failed to get trends', error);
    res.status(500).json({ success: false, error: 'Failed to get trends' });
  }
});

// ===== ASSETS ENDPOINTS =====

// Get deployed assets
app.get('/api/assets', async (req, res) => {
  try {
    const deployments = await memory.getDeployments();
    res.json({
      success: true,
      data: deployments
    });
  } catch (error) {
    logger.error('API', 'Failed to get assets', error);
    res.status(500).json({ success: false, error: 'Failed to get assets' });
  }
});

// ===== PORTFOLIO ENDPOINTS =====

// Get portfolio status
app.get('/api/portfolio', async (req, res) => {
  try {
    const portfolio = await memory.getPortfolio();
    res.json({
      success: true,
      data: portfolio
    });
  } catch (error) {
    logger.error('API', 'Failed to get portfolio', error);
    res.status(500).json({ success: false, error: 'Failed to get portfolio' });
  }
});

// ===== FINANCIAL ENDPOINTS =====

// Get treasury status
app.get('/api/financial/treasury', (req, res) => {
  try {
    const status = agent.getStatus();
    res.json({
      success: true,
      data: status.treasury
    });
  } catch (error) {
    logger.error('API', 'Failed to get treasury', error);
    res.status(500).json({ success: false, error: 'Failed to get treasury' });
  }
});

// Get financial decisions
app.get('/api/financial/decisions', async (req, res) => {
  try {
    const decisions = await memory.getDecisions();
    res.json({
      success: true,
      data: decisions
    });
  } catch (error) {
    logger.error('API', 'Failed to get decisions', error);
    res.status(500).json({ success: false, error: 'Failed to get decisions' });
  }
});

// ===== SOCIAL ENDPOINTS =====

// Get social posts
app.get('/api/social/posts', async (req, res) => {
  try {
    const posts = await memory.getSocialPosts();
    res.json({
      success: true,
      data: posts
    });
  } catch (error) {
    logger.error('API', 'Failed to get social posts', error);
    res.status(500).json({ success: false, error: 'Failed to get social posts' });
  }
});

// Get social metrics
app.get('/api/social/metrics', (req, res) => {
  try {
    // This would come from the social module
    const metrics = {
      x: { followers: 2847, posts: 156, engagement: 4.2 },
      farcaster: { followers: 1234, posts: 89, engagement: 6.8 }
    };
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    logger.error('API', 'Failed to get social metrics', error);
    res.status(500).json({ success: false, error: 'Failed to get social metrics' });
  }
});

// ===== LOGS ENDPOINTS =====

// Get system logs
app.get('/api/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = await memory.getLogs(limit);
    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error('API', 'Failed to get logs', error);
    res.status(500).json({ success: false, error: 'Failed to get logs' });
  }
});

// ===== CONFIGURATION ENDPOINTS =====

// Get configuration
app.get('/api/config', async (req, res) => {
  try {
    const config = await memory.getConfig();
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    logger.error('API', 'Failed to get config', error);
    res.status(500).json({ success: false, error: 'Failed to get config' });
  }
});

// Update configuration
app.post('/api/config', async (req, res) => {
  try {
    await memory.saveConfig(req.body);
    res.json({
      success: true,
      message: 'Configuration updated'
    });
  } catch (error) {
    logger.error('API', 'Failed to save config', error);
    res.status(500).json({ success: false, error: 'Failed to save config' });
  }
});

// ===== HEALTH CHECK =====

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ===== ERROR HANDLING =====

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('API', 'Unhandled error', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info('Server', `OpenClaw API server running on port ${PORT}`);
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║           OpenClaw - Autonomous Strategic Brand Engine     ║
║                                                            ║
║                    API Server v1.0.0                       ║
║                                                            ║
║  Endpoints:                                                ║
║  - GET  /api/health          Health check                  ║
║  - GET  /api/agent/status    Agent status                  ║
║  - POST /api/agent/start     Start agent                   ║
║  - POST /api/agent/pause     Pause agent                   ║
║  - GET  /api/trends          Detected trends               ║
║  - GET  /api/assets          Deployed assets               ║
║  - GET  /api/portfolio       Portfolio status              ║
║  - GET  /api/financial/*     Financial data                ║
║  - GET  /api/social/*        Social media data             ║
║  - GET  /api/logs            System logs                   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
