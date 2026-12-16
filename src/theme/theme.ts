import { useSettingsStore } from '../store/settingsStore';

const light = {
  background: '#F7F7FA',
  surface: '#FFFFFF',
  text: '#15151A',
  muted: '#6B6B76',
  primary: '#3A4BE0',
  onPrimary: '#FFFFFF',
  danger: '#C62828',
  border: '#E2E2EA',
  success: '#2E7D32',
};

const dark: typeof light = {
  background: '#101014',
  surface: '#1B1B22',
  text: '#F2F2F5',
  muted: '#A0A0AB',
  primary: '#8C97FF',
  onPrimary: '#101014',
  danger: '#FF6B6B',
  border: '#2C2C36',
  success: '#66BB6A',
};

export type Theme = typeof light;

export const useTheme = (): Theme => (useSettingsStore(s => s.darkMode) ? dark : light);
