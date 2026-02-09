/**
 * Autonomous Scheduler
 * 
 * Manages cron-like scheduling for all agent operations.
 * Supports dynamic interval adjustment based on performance.
 */

interface ScheduledTask {
  name: string;
  callback: () => Promise<void>;
  interval: number;
  lastRun: number;
  nextRun: number;
  isRunning: boolean;
  isPaused: boolean;
  timeoutId?: NodeJS.Timeout;
}

interface ScheduleStats {
  name: string;
  interval: number;
  lastRun: string;
  nextRun: string;
  runCount: number;
  avgExecutionTime: number;
}

export class Scheduler {
  private tasks: Map<string, ScheduledTask> = new Map();
  private stats: Map<string, { runCount: number; totalExecutionTime: number }> = new Map();

  /**
   * Schedule a new recurring task
   */
  schedule(name: string, callback: () => Promise<void>, interval: number): void {
    if (this.tasks.has(name)) {
      throw new Error(`Task "${name}" already scheduled`);
    }

    const now = Date.now();
    const task: ScheduledTask = {
      name,
      callback,
      interval,
      lastRun: 0,
      nextRun: now + interval,
      isRunning: false,
      isPaused: false
    };

    this.tasks.set(name, task);
    this.stats.set(name, { runCount: 0, totalExecutionTime: 0 });

    // Schedule first execution
    this.scheduleNextRun(task);

    console.log(`[Scheduler] Task "${name}" scheduled every ${this.formatInterval(interval)}`);
  }

  /**
   * Cancel a scheduled task
   */
  cancel(name: string): boolean {
    const task = this.tasks.get(name);
    if (!task) return false;

    if (task.timeoutId) {
      clearTimeout(task.timeoutId);
    }

    this.tasks.delete(name);
    this.stats.delete(name);

    console.log(`[Scheduler] Task "${name}" cancelled`);
    return true;
  }

  /**
   * Pause all scheduled tasks
   */
  pauseAll(): void {
    for (const task of this.tasks.values()) {
      task.isPaused = true;
      if (task.timeoutId) {
        clearTimeout(task.timeoutId);
        task.timeoutId = undefined;
      }
    }
    console.log('[Scheduler] All tasks paused');
  }

  /**
   * Resume all paused tasks
   */
  resumeAll(): void {
    for (const task of this.tasks.values()) {
      if (task.isPaused) {
        task.isPaused = false;
        task.nextRun = Date.now() + task.interval;
        this.scheduleNextRun(task);
      }
    }
    console.log('[Scheduler] All tasks resumed');
  }

  /**
   * Pause a specific task
   */
  pause(name: string): boolean {
    const task = this.tasks.get(name);
    if (!task) return false;

    task.isPaused = true;
    if (task.timeoutId) {
      clearTimeout(task.timeoutId);
      task.timeoutId = undefined;
    }

    console.log(`[Scheduler] Task "${name}" paused`);
    return true;
  }

  /**
   * Resume a specific task
   */
  resume(name: string): boolean {
    const task = this.tasks.get(name);
    if (!task || !task.isPaused) return false;

    task.isPaused = false;
    task.nextRun = Date.now() + task.interval;
    this.scheduleNextRun(task);

    console.log(`[Scheduler] Task "${name}" resumed`);
    return true;
  }

  /**
   * Adjust interval for a task
   */
  adjustInterval(name: string, newInterval: number): boolean {
    const task = this.tasks.get(name);
    if (!task) return false;

    task.interval = newInterval;
    
    // Recalculate next run
    if (!task.isPaused) {
      if (task.timeoutId) {
        clearTimeout(task.timeoutId);
      }
      task.nextRun = Date.now() + newInterval;
      this.scheduleNextRun(task);
    }

    console.log(`[Scheduler] Task "${name}" interval adjusted to ${this.formatInterval(newInterval)}`);
    return true;
  }

  /**
   * Get next run time for a task
   */
  getNextRunTime(name: string): Date | null {
    const task = this.tasks.get(name);
    if (!task) return null;
    return new Date(task.nextRun);
  }

  /**
   * Get all scheduled tasks
   */
  getAllTasks(): ScheduleStats[] {
    return Array.from(this.tasks.values()).map(task => {
      const stats = this.stats.get(task.name)!;
      return {
        name: task.name,
        interval: task.interval,
        lastRun: task.lastRun ? new Date(task.lastRun).toISOString() : 'Never',
        nextRun: new Date(task.nextRun).toISOString(),
        runCount: stats.runCount,
        avgExecutionTime: stats.runCount > 0 ? 
          stats.totalExecutionTime / stats.runCount : 0
      };
    });
  }

  /**
   * Get task status
   */
  getTaskStatus(name: string): { 
    exists: boolean; 
    isRunning: boolean; 
    isPaused: boolean;
    nextRun: Date | null;
  } {
    const task = this.tasks.get(name);
    if (!task) {
      return { exists: false, isRunning: false, isPaused: false, nextRun: null };
    }

    return {
      exists: true,
      isRunning: task.isRunning,
      isPaused: task.isPaused,
      nextRun: new Date(task.nextRun)
    };
  }

  /**
   * Execute a task immediately (manual trigger)
   */
  async executeNow(name: string): Promise<boolean> {
    const task = this.tasks.get(name);
    if (!task || task.isRunning) return false;

    await this.executeTask(task);
    return true;
  }

  /**
   * Private: Schedule next execution
   */
  private scheduleNextRun(task: ScheduledTask): void {
    if (task.isPaused || task.isRunning) return;

    const now = Date.now();
    const delay = Math.max(0, task.nextRun - now);

    task.timeoutId = setTimeout(() => {
      this.executeTask(task);
    }, delay);
  }

  /**
   * Private: Execute a task
   */
  private async executeTask(task: ScheduledTask): Promise<void> {
    if (task.isRunning) return;

    task.isRunning = true;
    task.lastRun = Date.now();

    const startTime = Date.now();

    try {
      console.log(`[Scheduler] Executing task "${task.name}"`);
      await task.callback();
      
      const executionTime = Date.now() - startTime;
      const stats = this.stats.get(task.name)!;
      stats.runCount++;
      stats.totalExecutionTime += executionTime;

      console.log(`[Scheduler] Task "${task.name}" completed in ${executionTime}ms`);
    } catch (error) {
      console.error(`[Scheduler] Task "${task.name}" failed:`, error);
    } finally {
      task.isRunning = false;
      
      // Schedule next run
      if (!task.isPaused) {
        task.nextRun = Date.now() + task.interval;
        this.scheduleNextRun(task);
      }
    }
  }

  /**
   * Private: Format interval for display
   */
  private formatInterval(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }
}
