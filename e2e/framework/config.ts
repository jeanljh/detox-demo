const port = Number(process.env.MOCK_SERVER_PORT ?? 3001);

export const E2EConfig = {
  mockServerUrl: `http://localhost:${port}`,
  // Works on Android too, through `adb reverse`.
  appServerUrl: `http://localhost:${port}`,
  tenant: `worker-${process.env.JEST_WORKER_ID ?? '1'}`,
  seed: Number(process.env.E2E_SEED ?? Math.floor(Math.random() * 1_000_000)),
  timeouts: {
    default: 10_000,
    long: 30_000,
  },
  updateBaselines: process.env.UPDATE_BASELINES === 'true',
  isCI: process.env.CI === 'true',
} as const;
