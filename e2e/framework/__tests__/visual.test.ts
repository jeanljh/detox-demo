jest.mock('detox', () => ({}));

import { baselineKey } from '../visual/visual';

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
