/**
 * Design tokens. Re-branding the app = edit this file (+ app.identity.js).
 * Components must use these tokens via `useTheme()`; never hardcode colors or sizes.
 */
import { useColorScheme } from 'react-native';

// Place brand: warm paper, near-black ink, one blue, gold only for money.
const palette = {
  brand: '#1E5BFF',
  brandDark: '#5B87FF',
  brandSoft: '#E8EEFF',
  brandSoftDark: '#18213D',
  gold: '#B8922F',
  goldDark: '#D9B455',
  white: '#FFFFFF',
  paper: '#FAFAF7',
  ink: '#111111',
  night: '#0C0D0F',
  gray100: '#EFEFEA',
  gray200: '#E2E2DC',
  gray400: '#9A9C97',
  gray600: '#5F625D',
  gray800: '#26282B',
  gray900: '#17181B',
  bubble: '#ECECEE',
  bubbleDark: '#24262A',
  red: '#D93F3F',
  green: '#1F8A50',
  greenDark: '#3DBA75',
};

export type ColorTokens = {
  background: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  /** Tinted background behind primary-colored content (chips, icons, selected states). */
  primarySoft: string;
  /** Money amounts only. */
  money: string;
  /** Incoming chat bubble (Max). Outgoing bubbles use `primary`. */
  bubble: string;
  danger: string;
  success: string;
};

const light: ColorTokens = {
  background: palette.paper,
  surface: palette.white,
  border: palette.gray200,
  text: palette.ink,
  textMuted: palette.gray600,
  primary: palette.brand,
  onPrimary: palette.white,
  primarySoft: palette.brandSoft,
  money: palette.gold,
  bubble: palette.bubble,
  danger: palette.red,
  success: palette.green,
};

const dark: ColorTokens = {
  background: palette.night,
  surface: palette.gray900,
  border: palette.gray800,
  text: palette.paper,
  textMuted: palette.gray400,
  primary: palette.brandDark,
  onPrimary: palette.white,
  primarySoft: palette.brandSoftDark,
  money: palette.goldDark,
  bubble: palette.bubbleDark,
  danger: palette.red,
  success: palette.greenDark,
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;

// System font by default. To use a custom font, load it with expo-font and set `family`.
export const typography = {
  family: undefined as string | undefined,
  display: { fontSize: 34, fontWeight: '800' as const, lineHeight: 40, letterSpacing: -0.6 },
  title: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34, letterSpacing: -0.3 },
  heading: { fontSize: 20, fontWeight: '600' as const, lineHeight: 26 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  label: { fontSize: 14, fontWeight: '500' as const, lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
};

export type TypographyVariant = Exclude<keyof typeof typography, 'family'>;

export const themes = { light, dark };

export type Theme = {
  scheme: 'light' | 'dark';
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export function getTheme(scheme: 'light' | 'dark'): Theme {
  return { scheme, colors: themes[scheme], spacing, radius, typography };
}

/** Current theme, following the system light/dark setting. */
export function useTheme(): Theme {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return getTheme(scheme);
}
