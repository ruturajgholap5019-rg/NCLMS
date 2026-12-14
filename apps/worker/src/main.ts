import { OutboxWorker, loadWorkerConfig } from './worker';

function bootstrap(): void {
  const config = loadWorkerConfig();
  const worker = new OutboxWorker(config);
  worker.start();

  const shutdown = () => {
    worker.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
