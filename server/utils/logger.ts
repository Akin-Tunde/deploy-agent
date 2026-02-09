/**
 * Logger Utility
 * 
 * Handles all logging with different levels and persists to memory.
 */

import { MemoryManager } from './memory';

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'success';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  metadata?: any;
}

interface LoggerConfig {
  minLevel: LogLevel;
  enableConsole: boolean;
  enableMemory: boolean;
  maxMemoryLogs: number;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  success: 1
};

const COLORS: Record<LogLevel, string> = {
  debug: '\x1b[36m',    // Cyan
  info: '\x1b[34m',     // Blue
  warn: '\x1b[33m',     // Yellow
  error: '\x1b[31m',    // Red
  success: '\x1b[32m'   // Green
};

const RESET = '\x1b[0m';

export class Logger {
  private memory: MemoryManager;
  private config: LoggerConfig;
  private recentLogs: LogEntry[] = [];

  constructor(memory: MemoryManager, config: Partial<LoggerConfig> = {}) {
    this.memory = memory;
    this.config = {
      minLevel: 'info',
      enableConsole: true,
      enableMemory: true,
      maxMemoryLogs: 1000,
      ...config
    };
  }

  /**
   * Log a debug message
   */
  debug(module: string, message: string, metadata?: any): void {
    this.log('debug', module, message, metadata);
  }

  /**
   * Log an info message
   */
  info(module: string, message: string, metadata?: any): void {
    this.log('info', module, message, metadata);
  }

  /**
   * Log a warning message
   */
  warn(module: string, message: string, metadata?: any): void {
    this.log('warn', module, message, metadata);
  }

  /**
   * Log an error message
   */
  error(module: string, message: string, metadata?: any): void {
    this.log('error', module, message, metadata);
  }

  /**
   * Log a success message
   */
  success(module: string, message: string, metadata?: any): void {
    this.log('success', module, message, metadata);
  }

  /**
   * Get recent logs
   */
  getRecentLogs(limit: number = 100): LogEntry[] {
    return this.recentLogs.slice(-limit);
  }

  /**
   * Get logs by level
   */
  getLogsByLevel(level: LogLevel, limit: number = 100): LogEntry[] {
    return this.recentLogs
      .filter(log => log.level === level)
      .slice(-limit);
  }

  /**
   * Get logs by module
   */
  getLogsByModule(module: string, limit: number = 100): LogEntry[] {
    return this.recentLogs
      .filter(log => log.module === module)
      .slice(-limit);
  }

  /**
   * Clear recent logs
   */
  clearLogs(): void {
    this.recentLogs = [];
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Private: Main log method
   */
  private log(level: LogLevel, module: string, message: string, metadata?: any): void {
    // Check minimum level
    if (LOG_LEVELS[level] < LOG_LEVELS[this.config.minLevel]) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      module,
      message,
      metadata
    };

    // Add to recent logs
    this.recentLogs.push(entry);
    
    // Trim if needed
    if (this.recentLogs.length > this.config.maxMemoryLogs) {
      this.recentLogs = this.recentLogs.slice(-this.config.maxMemoryLogs);
    }

    // Console output
    if (this.config.enableConsole) {
      this.consoleOutput(entry);
    }

    // Memory storage
    if (this.config.enableMemory) {
      this.memory.storeLog(entry).catch(err => {
        console.error('Failed to store log:', err);
      });
    }
  }

  /**
   * Private: Console output with colors
   */
  private consoleOutput(entry: LogEntry): void {
    const color = COLORS[entry.level];
    const levelStr = entry.level.toUpperCase().padStart(7);
    const timestamp = entry.timestamp.split('T')[1].split('.')[0];
    
    const output = `${color}[${timestamp}] ${levelStr} ${RESET}` +
      `[${entry.module.padEnd(15)}] ${entry.message}`;
    
    console.log(output);
    
    if (entry.metadata && entry.level === 'error') {
      console.log('  Metadata:', entry.metadata);
    }
  }
}

// Create a simple console logger for non-agent contexts
export function createConsoleLogger(): Logger {
  return new Logger({} as MemoryManager, {
    enableMemory: false,
    enableConsole: true
  });
}
