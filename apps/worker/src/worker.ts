export interface WorkerConfig {
  pollIntervalMs: number;
}

export function loadWorkerConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  const raw = Number(env.WORKER_POLL_INTERVAL_MS ?? '5000');
  const pollIntervalMs = Number.isFinite(raw) && raw >= 500 ? raw : 5000;
  return { pollIntervalMs };
}

export class OutboxWorker {
  private timer: NodeJS.Timeout | null = null;
  private isShuttingDown = false;

  constructor(private readonly config: WorkerConfig) {}

  start(): void {
    if (this.timer) return;
    // Phase 1 skeleton: polls transactional outbox once Prisma client is wired in Phase 3+
    this.timer = setInterval(() => {
      if (this.isShuttingDown) return;
    }, this.config.pollIntervalMs);
  }

  stop(): void {
    this.isShuttingDown = true;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  isRunning(): boolean {
    return this.timer !== null && !this.isShuttingDown;
  }
}
