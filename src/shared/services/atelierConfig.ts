// src/shared/services/atelierConfig.ts
// Atelier Runtime Mobile App Control Center client for Noor-ul-Quran

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import {
  BUNDLED_ATELIER_DEFAULTS,
  createAtelierSyncClient,
  isAdAllowed as evalAdAllowed,
  isModuleEnabled as evalModuleEnabled,
  resolveFlowText as evalFlowText,
  type AtelierBannerItem,
  type AtelierClientConfig,
  type AtelierEnv,
  type AtelierSyncStatus,
} from './atelierEngine';

export type {
  AtelierAdsConfig,
  AtelierBannerItem,
  AtelierClientConfig,
  AtelierColorPalette,
  AtelierEnv,
  AtelierFlowConfig,
  AtelierShapeTokens,
  AtelierSyncStatus,
  AtelierThemeTokens,
  AtelierTypographyTokens,
} from './atelierEngine';
export { BUNDLED_ATELIER_DEFAULTS, resolveSplashDurationMs, safeParseConfig } from './atelierEngine';

const BASE_URL = (
  process.env.EXPO_PUBLIC_ATELIER_URL || 'http://127.0.0.1:3005'
).replace(/\/+$/, '');
const APP_SLUG = process.env.EXPO_PUBLIC_ATELIER_SLUG || 'quran-pak';
export const ATELIER_APP_SLUG = APP_SLUG;
const API_KEY =
  process.env.EXPO_PUBLIC_ATELIER_API_KEY ||
  'atl_live_875cd4c73c99804b2b1bc2a1d0c19c1f';
export const ATELIER_ENV: AtelierEnv =
  process.env.EXPO_PUBLIC_ATELIER_ENV === 'production' ? 'production' : 'staging';

interface AtelierStoreState {
  config: AtelierClientConfig;
  pendingConfig: AtelierClientConfig | null;
  status: AtelierSyncStatus;
  qaCountry: string | null;
  isPaidUser: boolean;
  lastFullScreenAdAtMs: number;
  dismissedBannerIds: string[];
  initialized: boolean;
  previewActive: boolean;
  init: () => Promise<void>;
  refresh: (force?: boolean) => Promise<void>;
  applyPendingUpdateAtSafeBoundary: () => void;
  setStagingQaCountry: (iso2OrNull: string | null) => Promise<boolean>;
  setVerifiedPurchaseEntitlement: (isPaid: boolean) => void;
  recordFullScreenAdShown: () => void;
  applyPreviewPatch: (patch: Partial<AtelierClientConfig>) => void;
  dismissBanner: (id: string) => void;
  isFeatureEnabled: (key: string, defaultValue?: boolean) => boolean;
  isModuleEnabled: (key: string, defaultValue?: boolean) => boolean;
  isAdAllowed: (placementKey: string) => boolean;
  getString: (key: string, fallback: string) => string;
  resolveFlowText: (
    localizedMap: Record<string, string> | undefined,
    selectedLanguage?: string | null,
  ) => string;
}

const syncClient = createAtelierSyncClient({
  baseUrl: BASE_URL,
  appSlug: APP_SLUG,
  apiKey: API_KEY,
  env: ATELIER_ENV,
  platform: Platform.OS === 'ios' ? 'ios' : 'android',
  appVersion: '1.0.0',
  deviceId: 'noor-local-device',
  defaultCountry: 'PK',
  locale: 'en',
  fetchTimeoutMs: 3000,
  minRefreshIntervalMs: ATELIER_ENV === 'production' ? 12 * 60 * 60 * 1000 : 15_000,
  storage: {
    getItem: (k) => AsyncStorage.getItem(k),
    setItem: (k, v) => AsyncStorage.setItem(k, v),
  },
  fetchImpl: fetch,
  onStateChange: ({ config, pendingConfig, status, qaCountry }) => {
    if (useAtelierStore.getState().previewActive) return;
    useAtelierStore.setState({ config, pendingConfig, status, qaCountry });
  },
});

export const useAtelierStore = create<AtelierStoreState>((set, get) => ({
  config: BUNDLED_ATELIER_DEFAULTS,
  pendingConfig: null,
  status: 'default',
  qaCountry: null,
  isPaidUser: false,
  lastFullScreenAdAtMs: 0,
  dismissedBannerIds: [],
  initialized: false,
  previewActive: false,

  init: async () => {
    if (!get().initialized) {
      set({ initialized: true });
      await syncClient.init({ awaitFetch: false });
      return;
    }
    await syncClient.refresh({ force: false, applyImmediately: false });
  },

  refresh: async (force = false) => {
    await syncClient.refresh({ force, applyImmediately: true });
  },

  applyPendingUpdateAtSafeBoundary: () => {
    syncClient.applyPendingUpdateAtSafeBoundary();
  },

  setStagingQaCountry: async (iso2OrNull: string | null) => {
    return syncClient.setStagingQaCountry(iso2OrNull);
  },

  setVerifiedPurchaseEntitlement: (isPaid: boolean) => {
    set({ isPaidUser: isPaid });
  },

  recordFullScreenAdShown: () => {
    set({ lastFullScreenAdAtMs: Date.now() });
  },

  applyPreviewPatch: (patch: Partial<AtelierClientConfig>) =>
    set((state) => ({
      previewActive: true,
      config: {
        ...state.config,
        ...(patch.theme ? { theme: patch.theme } : {}),
        ...(patch.strings ? { strings: patch.strings } : {}),
        ...(Array.isArray(patch.banners)
          ? { banners: patch.banners as AtelierBannerItem[] }
          : {}),
        ...(patch.flow !== undefined ? { flow: patch.flow } : {}),
        ...(patch.modules !== undefined ? { modules: patch.modules } : {}),
        ...(patch.ads !== undefined ? { ads: patch.ads } : {}),
        ...(patch.system ? { system: patch.system } : {}),
        ...(patch.flags ? { flags: patch.flags } : {}),
      },
    })),

  dismissBanner: (id: string) =>
    set((state) => ({
      dismissedBannerIds: state.dismissedBannerIds.includes(id)
        ? state.dismissedBannerIds
        : [...state.dismissedBannerIds, id],
    })),

  isFeatureEnabled: (key: string, defaultValue = false) => {
    const raw = get().config.flags?.[key];
    if (typeof raw === 'boolean') return raw;
    return defaultValue;
  },

  isModuleEnabled: (key: string, defaultValue = true) =>
    evalModuleEnabled(get().config, key, defaultValue),

  isAdAllowed: (placementKey: string) =>
    evalAdAllowed(get().config, placementKey, {
      isPaidUser: get().isPaidUser,
      lastFullScreenAdAtMs: get().lastFullScreenAdAtMs,
    }),

  getString: (key: string, fallback: string) => {
    const val = get().config.strings?.values?.[key];
    return typeof val === 'string' && val.trim().length > 0 ? val : fallback;
  },

  resolveFlowText: (localizedMap, selectedLanguage) =>
    evalFlowText(localizedMap, {
      selectedLanguage,
      deviceLanguage: get().config.strings?.locale,
      defaultLanguage: get().config.flow?.language?.preselected || 'en',
      supportedLanguages: get().config.flow?.language?.options ?? ['en'],
    }),
}));
