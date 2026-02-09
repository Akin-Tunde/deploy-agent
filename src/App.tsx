import { useState, useEffect } from 'react';
import { 
  Activity, TrendingUp, Wallet, Bot, 
  Twitter, MessageCircle, Image, Coins,
  AlertCircle, CheckCircle, XCircle,
  Zap, Clock, DollarSign,
  ArrowUpRight, RefreshCw,
  Play, Pause, RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from '@/lib/utils';
import './App.css';

// Types
interface AgentStatus {
  isRunning: boolean;
  lastCycle: string;
  nextCycle: string;
  totalCycles: number;
  currentMode: 'active' | 'paused' | 'error';
}

interface TreasuryData {
  totalValue: number;
  availableBalance: number;
  investedAmount: number;
  dailyChange: number;
  weeklyChange: number;
}

interface Asset {
  id: string;
  name: string;
  type: 'token' | 'nft';
  status: 'active' | 'sold' | 'pending';
  initialCost: number;
  currentValue: number;
  roi: number;
  deployedAt: string;
  contractAddress: string;
}

interface Trend {
  id: string;
  narrative: string;
  viralityScore: number;
  sentimentScore: number;
  detectedAt: string;
  status: 'analyzing' | 'approved' | 'rejected' | 'deployed';
}

interface LogEntry {
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  module: string;
}

interface SocialMetric {
  platform: 'x' | 'farcaster';
  followers: number;
  posts: number;
  engagement: number;
  impressions: number;
}

// Mock Data
const mockROIHistory = [
  { date: 'Mon', roi: 12.5, value: 12500 },
  { date: 'Tue', roi: 15.2, value: 14200 },
  { date: 'Wed', roi: 14.8, value: 13800 },
  { date: 'Thu', roi: 18.3, value: 16500 },
  { date: 'Fri', roi: 22.1, value: 19200 },
  { date: 'Sat', roi: 24.5, value: 21500 },
  { date: 'Sun', roi: 28.7, value: 24800 },
];

const mockSentimentData = [
  { time: '00:00', sentiment: 0.45, volume: 1200 },
  { time: '04:00', sentiment: 0.52, volume: 800 },
  { time: '08:00', sentiment: 0.38, volume: 2400 },
  { time: '12:00', sentiment: 0.65, volume: 3600 },
  { time: '16:00', sentiment: 0.71, volume: 4200 },
  { time: '20:00', sentiment: 0.58, volume: 3100 },
  { time: '23:59', sentiment: 0.48, volume: 1800 },
];

const mockAssets: Asset[] = [
  { id: '1', name: 'BaseDoge', type: 'token', status: 'active', initialCost: 500, currentValue: 1250, roi: 150, deployedAt: '2024-01-15', contractAddress: '0x1234...5678' },
  { id: '2', name: 'CryptoPaws', type: 'nft', status: 'active', initialCost: 800, currentValue: 640, roi: -20, deployedAt: '2024-01-14', contractAddress: '0xabcd...efgh' },
  { id: '3', name: 'MoonCat', type: 'token', status: 'sold', initialCost: 300, currentValue: 750, roi: 150, deployedAt: '2024-01-13', contractAddress: '0x9876...5432' },
  { id: '4', name: 'BaseArt #001', type: 'nft', status: 'active', initialCost: 200, currentValue: 280, roi: 40, deployedAt: '2024-01-12', contractAddress: '0xijkl...mnop' },
];

const mockTrends: Trend[] = [
  { id: '1', narrative: 'AI Agents on Base', viralityScore: 0.89, sentimentScore: 0.72, detectedAt: '2024-01-20 14:30', status: 'deployed' },
  { id: '2', narrative: 'DeFi Summer 2.0', viralityScore: 0.76, sentimentScore: 0.65, detectedAt: '2024-01-20 12:15', status: 'approved' },
  { id: '3', narrative: 'Meme Coin Madness', viralityScore: 0.92, sentimentScore: -0.35, detectedAt: '2024-01-20 10:45', status: 'rejected' },
  { id: '4', narrative: 'NFT Renaissance', viralityScore: 0.68, sentimentScore: 0.58, detectedAt: '2024-01-20 08:20', status: 'analyzing' },
];

const mockLogs: LogEntry[] = [
  { timestamp: '2024-01-20 15:42:18', type: 'success', message: 'Successfully deployed BaseDoge token on Base network', module: 'Onchain' },
  { timestamp: '2024-01-20 15:40:33', type: 'info', message: 'Sentiment check passed: 0.72 > threshold', module: 'Sentiment' },
  { timestamp: '2024-01-20 15:38:12', type: 'info', message: 'Generated creative assets for AI Agents trend', module: 'Creative' },
  { timestamp: '2024-01-20 15:35:45', type: 'success', message: 'Posted to X: "AI Agents are taking over Base! 🚀"', module: 'Social' },
  { timestamp: '2024-01-20 15:30:00', type: 'warning', message: 'Trend rejected: Meme Coin Madness (sentiment: -0.35)', module: 'Trend' },
  { timestamp: '2024-01-20 15:25:22', type: 'info', message: 'Detected 3 new trending narratives', module: 'Trend' },
  { timestamp: '2024-01-20 15:20:15', type: 'success', message: 'ROI updated: Portfolio +12.5% ($2,450)', module: 'Finance' },
];

const mockSocialMetrics: SocialMetric[] = [
  { platform: 'x', followers: 2847, posts: 156, engagement: 4.2, impressions: 45200 },
  { platform: 'farcaster', followers: 1234, posts: 89, engagement: 6.8, impressions: 18700 },
];

function App() {
  const [agentStatus, setAgentStatus] = useState<AgentStatus>({
    isRunning: true,
    lastCycle: '2024-01-20 15:42:18',
    nextCycle: '2024-01-20 15:47:18',
    totalCycles: 1247,
    currentMode: 'active'
  });

  const [treasury] = useState<TreasuryData>({
    totalValue: 24850,
    availableBalance: 15200,
    investedAmount: 9650,
    dailyChange: 12.5,
    weeklyChange: 28.7
  });

  const [logs] = useState<LogEntry[]>(mockLogs);
  const [activeTab, setActiveTab] = useState('overview');

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setAgentStatus(prev => ({
        ...prev,
        nextCycle: new Date(Date.now() + 300000).toISOString().slice(0, 19).replace('T', ' ')
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleAgent = () => {
    setAgentStatus(prev => ({
      ...prev,
      isRunning: !prev.isRunning,
      currentMode: prev.isRunning ? 'paused' : 'active'
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'success':
      case 'deployed':
        return 'bg-emerald-500';
      case 'paused':
      case 'warning':
      case 'analyzing':
        return 'bg-amber-500';
      case 'error':
      case 'rejected':
        return 'bg-red-500';
      default:
        return 'bg-slate-500';
    }
  };

  const getTrendStatusBadge = (status: Trend['status']) => {
    const styles = {
      analyzing: 'bg-amber-100 text-amber-800 border-amber-200',
      approved: 'bg-blue-100 text-blue-800 border-blue-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      deployed: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };
    return styles[status];
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">OpenClaw</h1>
                <p className="text-xs text-slate-500">Autonomous Strategic Brand Engine</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg">
                <div className={cn("w-2 h-2 rounded-full animate-pulse", getStatusColor(agentStatus.currentMode))} />
                <span className="text-sm font-medium text-slate-700">
                  {agentStatus.isRunning ? 'Agent Active' : 'Agent Paused'}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={toggleAgent}
                  className={agentStatus.isRunning ? 'text-amber-600 border-amber-200 hover:bg-amber-50' : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'}
                >
                  {agentStatus.isRunning ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
                  {agentStatus.isRunning ? 'Pause' : 'Resume'}
                </Button>
                <Button variant="outline" size="sm">
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Restart
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="assets">Assets</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Treasury Value</CardTitle>
                  <Wallet className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    ${treasury.totalValue.toLocaleString()}
                  </div>
                  <div className="flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm text-emerald-600 font-medium">+{treasury.weeklyChange}%</span>
                    <span className="text-xs text-slate-500 ml-1">this week</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Total ROI</CardTitle>
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">+28.7%</div>
                  <div className="flex items-center mt-1">
                    <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm text-emerald-600 font-medium">+12.5%</span>
                    <span className="text-xs text-slate-500 ml-1">today</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Active Assets</CardTitle>
                  <Coins className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">12</div>
                  <div className="flex items-center mt-1">
                    <span className="text-sm text-slate-600">8 tokens</span>
                    <span className="text-slate-400 mx-1">•</span>
                    <span className="text-sm text-slate-600">4 NFTs</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Cycles Completed</CardTitle>
                  <Activity className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">{agentStatus.totalCycles.toLocaleString()}</div>
                  <div className="flex items-center mt-1">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-600 ml-1">Last: {agentStatus.lastCycle.split(' ')[1]}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Portfolio Performance</CardTitle>
                  <CardDescription>ROI and portfolio value over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={mockROIHistory}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0052FF" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#0052FF" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#0052FF" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Market Sentiment</CardTitle>
                  <CardDescription>Real-time sentiment analysis from social platforms</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={mockSentimentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} domain={[-1, 1]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sentiment" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ fill: '#10B981', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Social Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Social Media Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mockSocialMetrics.map((metric) => (
                    <div key={metric.platform} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                      <div className={cn(
                        "w-12 h-12 rounded-lg flex items-center justify-center",
                        metric.platform === 'x' ? 'bg-black' : 'bg-purple-600'
                      )}>
                        {metric.platform === 'x' ? (
                          <Twitter className="w-6 h-6 text-white" />
                        ) : (
                          <MessageCircle className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 capitalize">
                          {metric.platform === 'x' ? 'X (Twitter)' : 'Farcaster'}
                        </h4>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <p className="text-2xl font-bold text-slate-900">{metric.followers.toLocaleString()}</p>
                            <p className="text-xs text-slate-500">Followers</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-slate-900">{metric.posts}</p>
                            <p className="text-xs text-slate-500">Posts</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-slate-900">{metric.engagement}%</p>
                            <p className="text-xs text-slate-500">Engagement</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-slate-900">{(metric.impressions / 1000).toFixed(1)}K</p>
                            <p className="text-xs text-slate-500">Impressions</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                  <CardDescription>Latest agent actions and decisions</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setActiveTab('logs')}>
                  View All
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {logs.slice(0, 5).map((log, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                      {log.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />}
                      {log.type === 'info' && <Activity className="w-5 h-5 text-blue-500 mt-0.5" />}
                      {log.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />}
                      {log.type === 'error' && <XCircle className="w-5 h-5 text-red-500 mt-0.5" />}
                      <div className="flex-1">
                        <p className="text-sm text-slate-900">{log.message}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">{log.module}</Badge>
                          <span className="text-xs text-slate-500">{log.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Tab */}
          <TabsContent value="financial" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">Total Treasury</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-slate-900">${treasury.totalValue.toLocaleString()}</div>
                  <Progress value={100} className="mt-3" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">Available Balance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emerald-600">${treasury.availableBalance.toLocaleString()}</div>
                  <Progress value={(treasury.availableBalance / treasury.totalValue) * 100} className="mt-3" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">Invested Amount</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">${treasury.investedAmount.toLocaleString()}</div>
                  <Progress value={(treasury.investedAmount / treasury.totalValue) * 100} className="mt-3" />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Asset Performance</CardTitle>
                <CardDescription>ROI breakdown by active asset</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAssets.map((asset) => (
                    <div key={asset.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center",
                          asset.type === 'token' ? 'bg-blue-100' : 'bg-purple-100'
                        )}>
                          {asset.type === 'token' ? (
                            <Coins className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Image className="w-5 h-5 text-purple-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{asset.name}</p>
                          <p className="text-xs text-slate-500">{asset.contractAddress}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn(
                          "font-bold",
                          asset.roi >= 0 ? 'text-emerald-600' : 'text-red-600'
                        )}>
                          {asset.roi >= 0 ? '+' : ''}{asset.roi}%
                        </p>
                        <p className="text-xs text-slate-500">${asset.currentValue} current value</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-2">
                    {logs.filter(l => l.module === 'Finance').map((log, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border-b border-slate-100">
                        <DollarSign className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{log.timestamp}</span>
                        <span className="text-sm text-slate-900">{log.message}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium">Trends Detected (24h)</CardTitle>
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-slate-900">47</div>
                  <p className="text-sm text-emerald-600 mt-1">+12 from yesterday</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium">Approved for Deploy</CardTitle>
                  <CheckCircle className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emerald-600">8</div>
                  <p className="text-sm text-slate-500 mt-1">Passing sentiment threshold</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium">Rejected Trends</CardTitle>
                  <XCircle className="w-4 h-4 text-slate-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-500">12</div>
                  <p className="text-sm text-slate-500 mt-1">Below sentiment threshold</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Active Trends</CardTitle>
                <CardDescription>Trends currently being monitored and analyzed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTrends.map((trend) => (
                    <div key={trend.id} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-slate-900">{trend.narrative}</h4>
                          <p className="text-sm text-slate-500">Detected: {trend.detectedAt}</p>
                        </div>
                        <Badge variant="outline" className={getTrendStatusBadge(trend.status)}>
                          {trend.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-slate-600">Virality Score</span>
                            <span className="text-sm font-medium">{(trend.viralityScore * 100).toFixed(0)}%</span>
                          </div>
                          <Progress value={trend.viralityScore * 100} className="h-2" />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-slate-600">Sentiment Score</span>
                            <span className={cn(
                              "text-sm font-medium",
                              trend.sentimentScore >= 0 ? 'text-emerald-600' : 'text-red-600'
                            )}>
                              {trend.sentimentScore > 0 ? '+' : ''}{trend.sentimentScore}
                            </span>
                          </div>
                          <Progress 
                            value={(trend.sentimentScore + 1) * 50} 
                            className={cn(
                              "h-2",
                              trend.sentimentScore >= 0 ? "bg-emerald-100" : "bg-red-100"
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assets Tab */}
          <TabsContent value="assets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Deployed Assets</CardTitle>
                <CardDescription>All tokens and NFTs deployed by the agent</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockAssets.map((asset) => (
                    <div key={asset.id} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-12 h-12 rounded-lg flex items-center justify-center",
                            asset.type === 'token' ? 'bg-blue-100' : 'bg-purple-100'
                          )}>
                            {asset.type === 'token' ? (
                              <Coins className="w-6 h-6 text-blue-600" />
                            ) : (
                              <Image className="w-6 h-6 text-purple-600" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900">{asset.name}</h4>
                            <Badge variant="outline" className="text-xs mt-1">
                              {asset.type.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        <Badge className={cn(
                          asset.status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                          asset.status === 'sold' ? 'bg-slate-100 text-slate-800' :
                          'bg-amber-100 text-amber-800'
                        )}>
                          {asset.status}
                        </Badge>
                      </div>
                      
                      <Separator className="my-3" />
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500">Initial Cost</p>
                          <p className="font-medium">${asset.initialCost}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Current Value</p>
                          <p className="font-medium">${asset.currentValue}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">ROI</p>
                          <p className={cn(
                            "font-medium",
                            asset.roi >= 0 ? 'text-emerald-600' : 'text-red-600'
                          )}>
                            {asset.roi >= 0 ? '+' : ''}{asset.roi}%
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Deployed</p>
                          <p className="font-medium">{asset.deployedAt}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 p-2 bg-slate-50 rounded text-xs font-mono text-slate-600">
                        {asset.contractAddress}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>System Logs</CardTitle>
                  <CardDescription>Complete history of agent actions and decisions</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Refresh
                  </Button>
                  <Button variant="outline" size="sm">
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {logs.map((log, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 border-b border-slate-100 hover:bg-slate-50">
                        {log.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5" />}
                        {log.type === 'info' && <Activity className="w-5 h-5 text-blue-500 mt-0.5" />}
                        {log.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />}
                        {log.type === 'error' && <XCircle className="w-5 h-5 text-red-500 mt-0.5" />}
                        <div className="flex-1">
                          <p className="text-sm text-slate-900">{log.message}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">{log.module}</Badge>
                            <span className="text-xs text-slate-500">{log.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-slate-600">Powered by OpenClaw on Base Network</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>Next cycle: {agentStatus.nextCycle.split(' ')[1]}</span>
              <span className="text-slate-300">|</span>
              <span>v1.0.0</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
