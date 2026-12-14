import { OutboxWorker, loadWorkerConfig } from './worker';

describe('OutboxWorker', () => {
  it('normalizes invalid poll interval to 5000ms', () => {
    expect(loadWorkerConfig({ WORKER_POLL_INTERVAL_MS: 'invalid' })).toEqual({
      pollIntervalMs: 5000,
    });
    expect(loadWorkerConfig({ WORKER_POLL_INTERVAL_MS: '100' })).toEqual({
      pollIntervalMs: 5000,
    });
    expect(loadWorkerConfig({ WORKER_POLL_INTERVAL_MS: '2000' })).toEqual({
      pollIntervalMs: 2000,
    });
  });

  it('starts and stops cleanly', () => {
    const worker = new OutboxWorker({ pollIntervalMs: 1000 });
    expect(worker.isRunning()).toBe(false);
    worker.start();
    expect(worker.isRunning()).toBe(true);
    worker.stop();
    expect(worker.isRunning()).toBe(false);
  });
});
