const detoxGlobalTeardown = require('detox/runners/jest/globalTeardown');

module.exports = async function globalTeardown() {
  try {
    await detoxGlobalTeardown();
  } finally {
    const child = globalThis.__MOCK_SERVER__;
    if (child && !child.killed) {
      child.kill();
    }
  }
};
