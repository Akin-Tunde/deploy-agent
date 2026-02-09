# OpenClaw - Autonomous Strategic Brand Engine

A self-sustaining, intelligent media hedge fund that autonomously identifies emerging cultural trends, creates and deploys onchain media assets (tokens and NFTs) on the Base network, strategically manages its own treasury, and adapts market activities based on performance and sentiment.

![OpenClaw Banner](https://img.shields.io/badge/OpenClaw-Autonomous%20Brand%20Engine-blue)
![Base Network](https://img.shields.io/badge/Base-Network-0052FF)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

### Core Capabilities

- **Trend Detection & Sentiment Analysis**
  - Monitors X (Twitter) and Farcaster for emerging narratives
  - Uses NLP for granular sentiment scoring
  - Tracks virality metrics and engagement patterns

- **Creative Asset Generation**
  - Autonomously generates visual assets (images, GIFs, videos)
  - Creates platform-optimized social media content
  - Maintains consistent brand identity

- **Onchain Asset Deployment**
  - Deploys tokens via Clanker on Base network
  - Deploys NFT collections via Zora
  - Provides initial liquidity on Base DEXs

- **Financial Intelligence Layer**
  - Real-time ROI tracking and portfolio management
  - Dynamic treasury allocation based on performance
  - Automated risk management (stop-loss, take-profit)
  - Public financial logging for transparency

- **Social Integration**
  - Automated posting to X and Farcaster
  - Engagement tracking and feedback loops
  - Community interaction and growth

### Admin Dashboard

- Real-time agent status monitoring
- Financial dashboard with ROI metrics
- Social media performance analytics
- Deployment history and logs
- Configuration management interface
- Manual intervention controls

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    OpenClaw Agent Engine                     │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Trend      │  │   Creative   │  │   Onchain    │      │
│  │  Detection   │──│   Assets     │──│  Deployment  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                   │                   │           │
│         └───────────────────┼───────────────────┘           │
│                             ▼                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           Financial Intelligence Layer               │   │
│  │  (ROI Tracking, Treasury, Risk Management)          │   │
│  └─────────────────────────────────────────────────────┘   │
│                             │                               │
│                             ▼                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           Social Integration & Feedback              │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Admin Dashboard (React)                   │
│  - Real-time Monitoring  - Financial Analytics              │
│  - Asset Management      - Configuration                    │
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- API keys for:
  - OpenAI (creative generation)
  - X/Twitter (social integration)
  - Neynar (Farcaster integration)
  - Base network wallet with ETH

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/openclaw.git
cd openclaw
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your API keys
```

4. Start the development servers:
```bash
# Start both frontend and backend
npm run full:dev

# Or start separately
npm run dev        # Frontend only
npm run server:dev # Backend only
```

5. Open http://localhost:5173 for the dashboard

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API for image/text generation | Yes |
| `X_API_KEY` | X/Twitter API key | Yes |
| `X_API_SECRET` | X/Twitter API secret | Yes |
| `NEYNAR_API_KEY` | Neynar API for Farcaster | Yes |
| `BASE_RPC_URL` | Base network RPC endpoint | No |
| `AGENT_WALLET_PRIVATE_KEY` | Agent's wallet private key | Yes |

### Agent Parameters

Edit `server/agent.ts` to customize:

- `SENTIMENT_THRESHOLD_NEGATIVE`: Minimum sentiment for deployment (-0.5)
- `MAX_DAILY_SPEND`: Maximum daily spend in USD (1000)
- `MAX_SINGLE_ASSET_ALLOCATION`: Max % of treasury per asset (20%)
- `STOP_LOSS_THRESHOLD`: Auto-sell at loss threshold (-30%)
- `TREND_CHECK_INTERVAL`: How often to check trends (5 minutes)

## API Endpoints

### Agent Control
- `GET /api/agent/status` - Get agent status
- `POST /api/agent/start` - Start the agent
- `POST /api/agent/pause` - Pause the agent
- `POST /api/agent/resume` - Resume the agent

### Data
- `GET /api/trends` - Detected trends
- `GET /api/assets` - Deployed assets
- `GET /api/portfolio` - Portfolio status
- `GET /api/financial/treasury` - Treasury status
- `GET /api/social/posts` - Social media posts
- `GET /api/logs` - System logs

## Operational Principles

1. **Absolute Autonomy**: Operates without human intervention in core decision-making
2. **Profitability & Sustainability**: Prioritizes long-term financial health
3. **Transparency**: All significant decisions logged publicly
4. **Strategic Adaptability**: Learns from market feedback
5. **Base Network Native**: All transactions on Base

## Safety & Risk Management

- Daily spend limits prevent runaway spending
- Stop-loss mechanisms protect against major losses
- Portfolio diversification rules prevent over-concentration
- Sentiment thresholds prevent deployment during negative sentiment
- Ethical guidelines avoid harmful content

## Project Structure

```
openclaw/
├── src/                    # React frontend
│   ├── App.tsx            # Main dashboard
│   ├── App.css            # Styles
│   └── ...
├── server/                 # Backend API & Agent
│   ├── agent.ts           # Main agent orchestrator
│   ├── index.ts           # Express API server
│   ├── modules/           # Agent modules
│   │   ├── trend-detection.ts
│   │   ├── creative-assets.ts
│   │   ├── onchain-deployment.ts
│   │   ├── financial-intelligence.ts
│   │   └── social-integration.ts
│   └── utils/             # Utilities
│       ├── memory.ts      # Persistent storage
│       ├── scheduler.ts   # Cron-like scheduling
│       └── logger.ts      # Logging system
├── server/data/           # Markdown memory files
└── package.json
```

## Development Roadmap

- [x] Core agent infrastructure
- [x] Trend detection & sentiment analysis
- [x] Creative asset generation
- [x] Onchain deployment (Base)
- [x] Financial intelligence layer
- [x] Social integration
- [x] Admin dashboard
- [x] Persistent memory system
- [ ] x402 micropayment integration
- [ ] Advanced portfolio rebalancing
- [ ] Multi-agent coordination
- [ ] Governance token integration

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Disclaimer

This is experimental software. Use at your own risk. The autonomous nature of this agent means it will make independent financial decisions. Always monitor its activity and set appropriate limits.

## Support

- Twitter: [@OpenClawAI](https://twitter.com/OpenClawAI)
- Farcaster: [@openclaw](https://warpcast.com/openclaw)
- Discord: [Join our community](https://discord.gg/openclaw)

---

Built with on [Base](https://base.org) | Powered by [OpenClaw](https://openclaw.io)
#   d e p l o y - a g e n t  
 