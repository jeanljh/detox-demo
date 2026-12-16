import { device } from 'detox';
import { mockServer } from '../framework/api/MockServerClient';
import { E2EConfig } from '../framework/config';
import { attachFile, attachText } from '../framework/reporting/allure';

beforeEach(() => mockServer.reset());

afterEach(async () => {
  if (!(globalThis as { __E2E_TEST_FAILED__?: boolean }).__E2E_TEST_FAILED__) {
    return;
  }
  console.warn(
    `[e2e] "${expect.getState().currentTestName}" failed. Replay data with E2E_SEED=${E2EConfig.seed}`,
  );

  await Promise.allSettled([
    device.takeScreenshot('failure').then(file => attachFile('Screenshot', file, 'image/png')),
    device.generateViewHierarchyXml().then(xml => attachText('View hierarchy', xml, 'text/xml')),
    mockServer
      .requests()
      .then(log => attachText('Server traffic', JSON.stringify(log, null, 2), 'application/json')),
  ]);
});
