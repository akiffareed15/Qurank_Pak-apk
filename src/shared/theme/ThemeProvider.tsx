// src/theme/ThemeProvider.tsx

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { Platform, useColorScheme, type ViewStyle } from 'react-native';
import { lightColors, darkColors, ColorTokens } from './colors';
import { useSettingsStore } from '../store/settingsStore';
import { useAtelierStore } from '../services/atelierConfig';
import type { ThemeMode } from '../types';

function pickValidColor(candidate: string | undefined, fallback: string): string {
  if (typeof candidate === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(candidate.trim())) {
    return candidate.trim();
  }
  return fallback;
}

export interface ResolvedTypographyTokens {
  fontFamily?: string;
  headingFamily?: string;
  baseSize: number;
  scale: number;
  fontScaleRatio: number;
  headingWeight: '400' | '500' | '600' | '700' | '800';
}

export interface ResolvedShapeTokens {
  radiusSm: number;
  radiusMd: number;
  radiusLg: number;
  radiusFull: number;
}

export type ElevationShadowStyle = Pick<
  ViewStyle,
  'shadowOpacity' | 'shadowRadius' | 'shadowOffset' | 'elevation'
>;

const DEFAULT_TYPOGRAPHY: ResolvedTypographyTokens = {
  fontFamily: undefined,
  headingFamily: undefined,
  baseSize: 15,
  scale: 1.2,
  fontScaleRatio: 1,
  headingWeight: '700',
};

const DEFAULT_SHAPE: ResolvedShapeTokens = {
  radiusSm: 8,
  radiusMd: 14,
  radiusLg: 22,
  radiusFull: 9999,
};

function computeElevationStyle(level: number, isDark: boolean): ElevationShadowStyle {
  const clamped = Math.max(0, Math.min(5, Math.round(level)));
  if (clamped === 0) {
    return {
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: { width: 0, height: 0 },
      elevation: 0,
    };
  }
  const baseOpacity = isDark ? 0.14 : 0.08;
  return {
    shadowOpacity: Math.min(0.55, Number((baseOpacity * clamped).toFixed(2))),
    shadowRadius: clamped * 4,
    shadowOffset: { width: 0, height: clamped * 2 },
    elevation: clamped * 2,
  };
}

function normalizeWeight(weight: number | undefined): '400' | '500' | '600' | '700' | '800' {
  if (weight === 400 || weight === 500 || weight === 600 || weight === 700 || weight === 800) {
    return String(weight) as '400' | '500' | '600' | '700' | '800';
  }
  return '700';
}

interface ThemeContextType {
  colors: ColorTokens;
  typographyTokens: ResolvedTypographyTokens;
  shapeTokens: ResolvedShapeTokens;
  elevationLevel: number;
  elevationStyle: ElevationShadowStyle;
  hasRemoteTheme: boolean;
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: lightColors,
  typographyTokens: DEFAULT_TYPOGRAPHY,
  shapeTokens: DEFAULT_SHAPE,
  elevationLevel: 2,
  elevationStyle: computeElevationStyle(2, false),
  hasRemoteTheme: false,
  isDark: false,
  themeMode: 'light',
  setThemeMode: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const themeMode = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const remoteTheme = useAtelierStore((state) => state.config.theme);

  const isDark = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  }, [themeMode, systemColorScheme]);

  const remotePalette = useMemo(
    () =>
      isDark
        ? remoteTheme?.dark ?? remoteTheme?.darkColors
        : remoteTheme?.light ?? remoteTheme?.colors,
    [isDark, remoteTheme],
  );

  const hasRemoteTheme = Boolean(
    remotePalette || remoteTheme?.typography || remoteTheme?.shape || remoteTheme?.elevation !== undefined,
  );

  const colors = useMemo<ColorTokens>(() => {
    const base = isDark ? darkColors : lightColors;
    if (!remotePalette) return base;

    return {
      ...base,
      primary: pickValidColor(remotePalette.primary, base.primary),
      onPrimary: pickValidColor(remotePalette.onPrimary, base.onPrimary),
      secondary: pickValidColor(remotePalette.secondary, base.secondary),
      background: pickValidColor(remotePalette.background, base.background),
      card: pickValidColor(remotePalette.surface, base.card),
      surfaceVariant: pickValidColor(remotePalette.surfaceVariant, base.surfaceVariant),
      text: pickValidColor(remotePalette.text, base.text),
      textMuted: pickValidColor(remotePalette.textMuted, base.textMuted),
      border: pickValidColor(remotePalette.border, base.border),
      success: pickValidColor(remotePalette.success, base.success),
      warning: pickValidColor(remotePalette.warning, base.warning),
      danger: pickValidColor(remotePalette.error, base.danger),
    };
  }, [isDark, remotePalette]);

  const typographyTokens = useMemo<ResolvedTypographyTokens>(() => {
    const t = remoteTheme?.typography;
    if (!t) return DEFAULT_TYPOGRAPHY;
    const baseSize =
      typeof t.baseSize === 'number' && Number.isFinite(t.baseSize)
        ? Math.max(12, Math.min(20, t.baseSize))
        : DEFAULT_TYPOGRAPHY.baseSize;
    const scale =
      typeof t.scale === 'number' && Number.isFinite(t.scale)
        ? Math.max(1.05, Math.min(1.5, t.scale))
        : DEFAULT_TYPOGRAPHY.scale;

    return {
      fontFamily:
        typeof t.fontFamily === 'string' && t.fontFamily.trim().length > 0
          ? t.fontFamily.trim()
          : undefined,
      headingFamily:
        typeof t.headingFamily === 'string' && t.headingFamily.trim().length > 0
          ? t.headingFamily.trim()
          : undefined,
      baseSize,
      scale,
      fontScaleRatio: baseSize / 15,
      headingWeight: normalizeWeight(t.headingWeight),
    };
  }, [remoteTheme?.typography]);

  const shapeTokens = useMemo<ResolvedShapeTokens>(() => {
    const s = remoteTheme?.shape;
    if (!s) return DEFAULT_SHAPE;
    return {
      radiusSm: typeof s.radiusSm === 'number' ? Math.max(0, s.radiusSm) : DEFAULT_SHAPE.radiusSm,
      radiusMd: typeof s.radiusMd === 'number' ? Math.max(0, s.radiusMd) : DEFAULT_SHAPE.radiusMd,
      radiusLg: typeof s.radiusLg === 'number' ? Math.max(0, s.radiusLg) : DEFAULT_SHAPE.radiusLg,
      radiusFull:
        typeof s.radiusFull === 'number' ? Math.max(0, s.radiusFull) : DEFAULT_SHAPE.radiusFull,
    };
  }, [remoteTheme?.shape]);

  const elevationLevel =
    typeof remoteTheme?.elevation === 'number' && Number.isFinite(remoteTheme.elevation)
      ? Math.max(0, Math.min(5, Math.round(remoteTheme.elevation)))
      : 2;

  const elevationStyle = useMemo(
    () => computeElevationStyle(elevationLevel, isDark),
    [elevationLevel, isDark],
  );

  // Load curated Google Fonts dynamically on web so Atelier typography changes render live
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const families = Array.from(
      new Set(
        [typographyTokens.fontFamily, typographyTokens.headingFamily].filter(
          (f): f is string => Boolean(f && f.trim()),
        ),
      ),
    );
    if (families.length === 0) return;

    const query = families
      .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;500;600;700;800`)
      .join('&');
    const href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
    let link = document.getElementById('atelier-google-fonts') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = 'atelier-google-fonts';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }, [typographyTokens.fontFamily, typographyTokens.headingFamily]);

  const toggleTheme = React.useCallback(() => {
    setTheme(isDark ? 'light' : 'dark');
  }, [isDark, setTheme]);

  const value = useMemo(
    () => ({
      colors,
      typographyTokens,
      shapeTokens,
      elevationLevel,
      elevationStyle,
      hasRemoteTheme,
      isDark,
      themeMode,
      setThemeMode: setTheme,
      toggleTheme,
    }),
    [
      colors,
      typographyTokens,
      shapeTokens,
      elevationLevel,
      elevationStyle,
      hasRemoteTheme,
      isDark,
      themeMode,
      setTheme,
      toggleTheme,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
