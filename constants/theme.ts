/**
 * Professional News App Theme
 * Palette: Navy Blue, Slate Grey, Clean White
 */

import { Platform } from 'react-native';

const tintColorLight = '#1E3A8A'; // Deep Navy
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#0F172A', // Slate 900
    textSecondary: '#64748B', // Slate 500
    background: '#F8FAFC', // Slate 50
    surface: '#FFFFFF',
    primary: '#1E3A8A', // Deep Navy
    secondary: '#3B82F6', // Blue 500
    accent: '#F59E0B', // Amber 500
    error: '#EF4444', // Red 500
    success: '#10B981', // Emerald 500
    border: '#E2E8F0', // Slate 200
    tint: tintColorLight,
    icon: '#475569', // Slate 600
    tabIconDefault: '#94A3B8', // Slate 400
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#0F172A', // Slate 900
    surface: '#1E293B', // Slate 800
    primary: '#3B82F6', // Blue 500 (lighter for dark mode)
    secondary: '#60A5FA',
    accent: '#FBBF24',
    error: '#F87171',
    success: '#34D399',
    border: '#334155',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  round: 9999,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    mono: 'Menlo',
  },
  android: {
    sans: 'Roboto',
    serif: 'serif',
    mono: 'monospace',
  },
  default: {
    sans: 'System',
    serif: 'serif',
    mono: 'monospace',
  },
});
