import { device, by, element } from 'detox';
import fs from 'fs';
import path from 'path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { E2EConfig } from '../config';
import { attachFile } from '../reporting/allure';

const BASELINE_DIR = path.resolve(__dirname, '../../visual-baselines');
const DIFF_DIR = path.resolve(__dirname, '../../../artifacts/visual-diffs');

// Low on purpose: a missing button label changes only 0.05% of the screen.
const MAX_DIFF_RATIO = 0.0001;

// "emulator-5554 (Pixel_8)" -> "android-Pixel_8". The port changes between runs.
export function baselineKey(platform: string, deviceName: string): string {
  const type = /\(([^)]+)\)/.exec(deviceName)?.[1] ?? deviceName;
  return `${platform}-${type.replace(/[^a-z0-9]+/gi, '_')}`;
}

export interface VisualOptions {
  elementId?: string;
  maxDiffRatio?: number;
}

function isBlank({ data }: PNG): boolean {
  const first = data.readUInt32BE(0);
  for (let i = 4; i < data.length; i += 4) {
    if (data.readUInt32BE(i) !== first) {
      return false;
    }
  }
  return true;
}

export async function expectToMatchBaseline(name: string, opts: VisualOptions = {}): Promise<void> {
  const shot = opts.elementId
    ? await element(by.id(opts.elementId)).takeScreenshot(name)
    : await device.takeScreenshot(name);

  const actual = PNG.sync.read(fs.readFileSync(shot));
  if (isBlank(actual)) {
    throw new Error(`[visual] ${name}: the screenshot is blank. Try collapsable={false} on the element.`);
  }

  const deviceKey = baselineKey(device.getPlatform(), device.name);
  const baselinePath = path.join(BASELINE_DIR, deviceKey, `${name}.png`);

  const missing = !fs.existsSync(baselinePath);
  if (missing && E2EConfig.isCI && !E2EConfig.updateBaselines) {
    throw new Error(`[visual] No baseline for ${name} on ${deviceKey}`);
  }
  if (missing || E2EConfig.updateBaselines) {
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    fs.copyFileSync(shot, baselinePath);
    console.warn(`[visual] Recorded baseline ${path.relative(process.cwd(), baselinePath)}`);
    return;
  }

  const expected = PNG.sync.read(fs.readFileSync(baselinePath));
  if (actual.width !== expected.width || actual.height !== expected.height) {
    throw new Error(
      `[visual] ${name}: size ${actual.width}x${actual.height} differs from baseline ${expected.width}x${expected.height}`,
    );
  }
  const diff = new PNG({ width: actual.width, height: actual.height });
  const changed = pixelmatch(actual.data, expected.data, diff.data, actual.width, actual.height, {
    threshold: 0.1,
  });
  const ratio = changed / (actual.width * actual.height);
  const allowed = opts.maxDiffRatio ?? MAX_DIFF_RATIO;
  if (ratio > allowed) {
    fs.mkdirSync(DIFF_DIR, { recursive: true });
    const diffPath = path.join(DIFF_DIR, `${deviceKey}-${name}-diff.png`);
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
    await attachFile(`${name} (actual)`, shot, 'image/png');
    await attachFile(`${name} (diff)`, diffPath, 'image/png');
    throw new Error(
      `[visual] ${name}: ${(ratio * 100).toFixed(3)}% pixels differ (allowed ${allowed * 100}%)`,
    );
  }
}
