const { spawn } = require('child_process');
const path = require('path');
const detoxGlobalSetup = require('detox/runners/jest/globalSetup');

const PORT = Number(process.env.MOCK_SERVER_PORT || 3001);
const BASE = `http://localhost:${PORT}`;

async function isUp() {
  try {
    const res = await fetch(`${BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

async function waitUntilUp(server, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Mock server exited with code ${server.exitCode}`);
    }
    if (await isUp()) {
      return;
    }
    await new Promise(r => setTimeout(r, 300));
  }
  throw new Error(`Mock server did not start on ${BASE} within ${timeoutMs}ms`);
}

module.exports = async function globalSetup(globalConfig, projectConfig) {
  if (!(await isUp())) {
    const root = path.resolve(__dirname, '../..');
    const child = spawn(process.execPath, ['--import', 'tsx', path.join(root, 'mock-server/src/index.ts')], {
      cwd: root,
      env: { ...process.env, MOCK_SERVER_PORT: String(PORT) },
      stdio: 'inherit',
    });
    globalThis.__MOCK_SERVER__ = child;
    await waitUntilUp(child);
  }
  await detoxGlobalSetup(globalConfig, projectConfig);
};
