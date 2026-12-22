import fs from 'fs';
import os from 'os';
import path from 'path';
import { PNG } from 'pngjs';
import { baselineKey, expectToMatchBaseline } from '../visual/visual';

const mockTakeScreenshot = jest.fn();

jest.mock('detox', () => ({
  by: { id: (id: string) => id },
  device: { getPlatform: () => 'android', name: 'emulator-5554 (ShopLite_E2E)' },
  element: () => ({ takeScreenshot: mockTakeScreenshot }),
}));
jest.mock('../reporting/allure', () => ({ attachFile: jest.fn() }));

describe('baselineKey', () => {
  it('uses the stable device type, not the emulator port', () => {
    expect(baselineKey('android', 'emulator-5554 (ShopLite_E2E)')).toBe('android-ShopLite_E2E');
    expect(baselineKey('android', 'emulator-15586 (ShopLite_E2E)')).toBe('android-ShopLite_E2E');
  });

  it('handles iOS simulator names and bare names', () => {
    expect(baselineKey('ios', 'A1B2C3 (iPhone 16)')).toBe('ios-iPhone_16');
    expect(baselineKey('android', 'Pixel 8')).toBe('android-Pixel_8');
  });
});

describe('expectToMatchBaseline', () => {
  const baseline = path.resolve(__dirname, '../../visual-baselines/android-ShopLite_E2E/login.png');
  const shot = path.join(os.tmpdir(), `visual-test-${process.pid}.png`);
  const compare = () => expectToMatchBaseline('login', { elementId: 'login.screen' });

  const paint = (png: PNG, x: number, y: number, width: number, height: number) => {
    for (let row = y; row < y + height; row += 1) {
      for (let col = x; col < x + width; col += 1) {
        png.data.writeUInt32BE(0x000000ff, (row * png.width + col) * 4);
      }
    }
  };

  const takeScreenshot = (edit: (png: PNG) => void = () => {}) => {
    const png = PNG.sync.read(fs.readFileSync(baseline));
    edit(png);
    fs.writeFileSync(shot, PNG.sync.write(png));
    mockTakeScreenshot.mockResolvedValue(shot);
  };

  afterAll(() => fs.rmSync(shot, { force: true }));

  it('accepts an identical screenshot', async () => {
    takeScreenshot();
    await expect(compare()).resolves.toBeUndefined();
  });

  it('rejects a change the size of a button label', async () => {
    takeScreenshot(png => paint(png, 480, 890, 120, 20));
    await expect(compare()).rejects.toThrow('pixels differ');
  });

  it('rejects a blank screenshot', async () => {
    takeScreenshot(png => paint(png, 0, 0, png.width, png.height));
    await expect(compare()).rejects.toThrow('the screenshot is blank');
  });
});
