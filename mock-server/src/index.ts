import { buildServer } from './app';

const port = Number(process.env.MOCK_SERVER_PORT ?? 3001);
const host = process.env.MOCK_SERVER_HOST ?? '0.0.0.0';

const app = buildServer({ logger: process.env.MOCK_SERVER_LOG === 'true' });

app.listen({ port, host }).then(
  () => console.log(`[mock-server] listening on http://${host}:${port}`),
  err => {
    console.error(err);
    process.exit(1);
  },
);

const shutdown = () => app.close().then(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
