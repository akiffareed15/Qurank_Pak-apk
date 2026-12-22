// src/shared/services/atelierEngine.ts
// Pure TypeScript CRM Runtime Engine for Noor-ul-Quran (framework-agnostic for RN + Vitest E2E)

export type AtelierEnv = 'staging' | 'production';

export interface AtelierColorPalette {
  primary?: string;
  onPrimary?: string;
  secondary?: string;
  background?: string;
  surface?: string;
  surfaceVariant?: string;
  text?: string;
  textMuted?: string;
  border?: string;
  success?: string;
  warning?: string;
  error?: string;
  [key: string]: string | undefined;
}

export interface AtelierTypographyTokens {
  fontFamily?: string;
  headingFamily?: string;
  baseSize?: number;
  scale?: number;
  headingWeight?: number;
}

export interface AtelierShapeTokens {
  radiusSm?: number;
  radiusMd?: number;
  radiusLg?: number;
  radiusFull?: number;
}

export interface AtelierThemeTokens {
  light?: AtelierColorPalette;
  dark?: AtelierColorPalette;
  colors?: AtelierColorPalette;
  darkColors?: AtelierColorPalette;
  typography?: AtelierTypographyTokens;
  shape?: AtelierShapeTokens;
  elevation?: number;
}

export interface AtelierBannerItem {
  id: string;
  type?: string;
  title?: string;
  body?: string;
  image?: string;
  cta?: {
    label: string;
    kind?: 'deeplink' | 'url';
    target: string;
  } | null;
  ctaLabel?: string;
  ctaUrl?: string;
  dismissible?: boolean;
  tone?: string;
}

export type AtelierAdFormat =
  | 'banner'
  | 'interstitial'
  | 'rewarded'
  | 'native'
  | 'appOpen';

export interface AtelierAdPlacement {
  enabled: boolean;
  format: AtelierAdFormat;
  unitId: string;
  minIntervalSec: number;
}

export interface AtelierAdsConfig {
  schemaVersion?: number;
  enabled: boolean;
  formats: Partial<Record<AtelierAdFormat, boolean>>;
  placements: Record<string, AtelierAdPlacement>;
}

export interface AtelierModulesConfig {
  schemaVersion?: number;
  items: Record<string, boolean>;
}

export interface AtelierFlowOnboardingScreen {
  imageUrl?: string;
  lottieUrl?: string | null;
  title?: Record<string, string>;
  description?: Record<string, string>;
  buttonText?: Record<string, string>;
}

export interface AtelierFlowConfig {
  schemaVersion?: number;
  splash?: {
    logoUrl?: string;
    backgroundUrl?: string;
    durationMs?: number;
    tagline?: Record<string, string>;
  };
  paywall?: {
    title?: Record<string, string>;
    subtitle?: Record<string, string>;
    bullets?: Array<Record<string, string>>;
    imageUrl?: string;
    buttonText?: Record<string, string>;
    productIds?: string[];
    highlightedPlan?: string;
    closeDelaySec?: number;
  };
  language?: {
    title?: Record<string, string>;
    options?: string[];
    preselected?: string;
  };
  onboarding?: AtelierFlowOnboardingScreen[];
  home?: {
    headerTitle?: Record<string, string>;
    bannerImageUrl?: string;
    bannerLink?: string;
    moduleCardOrder?: string[];
  };
}

export interface AtelierClientConfig {
  meta: {
    app: string;
    version: number;
    publishedAt: string;
    etag: string;
    country?: string | null;
  };
  theme?: AtelierThemeTokens;
  strings?: {
    locale?: string;
    rtl?: boolean;
    values?: Record<string, string>;
  };
  assets?: Record<string, unknown>;
  flags?: Record<string, unknown>;
  banners?: AtelierBannerItem[];
  modules?: AtelierModulesConfig;
  ads?: AtelierAdsConfig;
  flow?: AtelierFlowConfig;
  parameters?: Record<string, unknown>;
  system?: {
    maintenance?: {
      active?: boolean;
      enabled?: boolean;
      message?: string;
      eta?: string | null;
    };
    update?: {
      forceUpdate?: boolean;
      softUpdate?: boolean;
      minVersion?: string;
      latestVersion?: string;
      message?: string;
      storeUrls?: {
        android?: string;
        ios?: string;
      };
    };
    killSwitch?: boolean;
  };
}

export const BUNDLED_ATELIER_DEFAULTS: AtelierClientConfig = {
  meta: {
    app: 'quran-pak',
    version: 0,
    publishedAt: '',
    etag: '',
  },
  theme: {},
  strings: {
    locale: 'en',
    rtl: false,
    values: {},
  },
  assets: {},
  flags: {},
  banners: [],
  modules: {
    schemaVersion: 1,
    items: {
      surahs: true,
      bookmarks: true,
      reader: true,
      settings: true,
    },
  },
  ads: {
    schemaVersion: 1,
    enabled: false,
    formats: {
      banner: true,
      interstitial: true,
      rewarded: true,
      native: false,
      appOpen: false,
    },
    placements: {},
  },
  flow: {
    schemaVersion: 1,
    splash: {
      logoUrl: '',
      backgroundUrl: '',
      durationMs: 1850,
      tagline: { en: 'Read & Reflect Daily' },
    },
    paywall: {
      title: { en: 'Support Noor-ul-Quran' },
      subtitle: { en: 'Ad-free reading experience' },
      bullets: [],
      imageUrl: '',
      buttonText: { en: 'Continue' },
      productIds: [],
      highlightedPlan: '',
      closeDelaySec: 2,
    },
    language: {
      title: { en: 'Choose Language' },
      options: ['en', 'ur'],
      preselected: 'en',
    },
    onboarding: [
      {
        imageUrl: '',
        lottieUrl: null,
        title: { en: 'Read Offline' },
        description: { en: 'Complete Quran text bundled for offline reading.' },
        buttonText: { en: 'Next' },
      },
      {
        imageUrl: '',
        lottieUrl: null,
        title: { en: 'IndoPak & Uthmani' },
        description: { en: 'Switch scripts and font sizes comfortably.' },
        buttonText: { en: 'Next' },
      },
      {
        imageUrl: '',
        lottieUrl: null,
        title: { en: 'Save Bookmarks' },
        description: { en: 'Resume your reading from your exact ayah.' },
        buttonText: { en: 'Get Started' },
      },
    ],
    home: {
      headerTitle: { en: 'NOOR-UL-QURAN' },
      bannerImageUrl: '',
      bannerLink: '',
      moduleCardOrder: ['surahs', 'bookmarks'],
    },
  },
  parameters: {},
  system: {
    maintenance: { active: false, enabled: false, message: '', eta: null },
    update: {
      forceUpdate: false,
      softUpdate: false,
      minVersion: '1.0.0',
      latestVersion: '1.0.0',
      message: '',
      storeUrls: { android: '', ios: '' },
    },
    killSwitch: false,
  },
};

export type AtelierSyncStatus =
  | 'default'
  | 'cached'
  | 'updated'
  | 'not_modified'
  | 'offline';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasValidSchemaVersion(section: unknown): boolean {
  if (!isRecord(section)) return true;
  if (section.schemaVersion === undefined) return true;
  return section.schemaVersion === 1;
}

/**
 * Safely parses CRM config JSON, validating schemaVersion === 1 for crm_modules/crm_ads/crm_flow
 * and ignoring unknown fields for forward compatibility. Returns null on corrupt/incompatible payloads.
 */
export function safeParseConfig(raw: string): AtelierClientConfig | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.meta)) return null;
    if (
      !hasValidSchemaVersion(parsed.modules) ||
      !hasValidSchemaVersion(parsed.ads) ||
      !hasValidSchemaVersion(parsed.flow)
    ) {
      return null;
    }
    return {
      ...BUNDLED_ATELIER_DEFAULTS,
      ...(parsed as Partial<AtelierClientConfig>),
      meta: {
        ...BUNDLED_ATELIER_DEFAULTS.meta,
        ...(parsed.meta as Partial<AtelierClientConfig['meta']>),
      },
    };
  } catch {
    return null;
  }
}

export function isModuleEnabled(
  config: AtelierClientConfig,
  moduleKey: string,
  defaultValue = true,
): boolean {
  const val = config.modules?.items?.[moduleKey];
  return typeof val === 'boolean' ? val : defaultValue;
}

const FULLSCREEN_FORMATS = new Set<AtelierAdFormat>([
  'interstitial',
  'rewarded',
  'appOpen',
]);

export function isAdAllowed(
  config: AtelierClientConfig,
  placementKey: string,
  opts: {
    isPaidUser: boolean;
    lastFullScreenAdAtMs?: number;
    nowMs?: number;
  },
): boolean {
  // Paid / remove-ads entitlement ALWAYS suppresses ads regardless of CRM config.
  if (opts.isPaidUser) return false;
  const ads = config.ads;
  if (!ads || !ads.enabled) return false;

  const placement = ads.placements?.[placementKey];
  if (!placement || !placement.enabled) return false;
  if (!ads.formats?.[placement.format]) return false;
  if (!placement.unitId || placement.unitId.trim().length === 0) return false;

  if (
    FULLSCREEN_FORMATS.has(placement.format) &&
    placement.minIntervalSec > 0 &&
    opts.lastFullScreenAdAtMs &&
    opts.lastFullScreenAdAtMs > 0
  ) {
    const now = opts.nowMs ?? Date.now();
    const elapsedSec = (now - opts.lastFullScreenAdAtMs) / 1000;
    if (elapsedSec < placement.minIntervalSec) return false;
  }

  return true;
}

export function resolveFlowText(
  localizedMap: Record<string, string> | undefined,
  opts: {
    selectedLanguage?: string | null;
    deviceLanguage?: string | null;
    defaultLanguage?: string;
    supportedLanguages?: string[];
  } = {},
): string {
  if (!localizedMap) return '';
  const defaultLang = (opts.defaultLanguage || 'en').trim().toLowerCase();
  const supported = new Set(
    (opts.supportedLanguages ?? [defaultLang]).map((l) => l.trim().toLowerCase()),
  );
  const selected = opts.selectedLanguage?.trim().toLowerCase();
  const device = opts.deviceLanguage?.trim().toLowerCase();

  const targetLang =
    selected && selected.length > 0
      ? selected
      : device && supported.has(device)
        ? device
        : defaultLang;

  const primary = localizedMap[targetLang];
  if (typeof primary === 'string' && primary.trim().length > 0) return primary;

  const fallback = localizedMap[defaultLang];
  if (typeof fallback === 'string' && fallback.trim().length > 0) return fallback;

  const enFallback = localizedMap['en'];
  return typeof enFallback === 'string' ? enFallback : '';
}

export function resolveSplashDurationMs(config: AtelierClientConfig): number {
  const raw = config.flow?.splash?.durationMs;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1850;
  return Math.max(0, Math.min(3000, Math.round(raw)));
}

export interface AtelierStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface AtelierSyncClientDeps {
  baseUrl: string;
  appSlug: string;
  apiKey: string;
  env: AtelierEnv;
  platform: 'android' | 'ios';
  appVersion: string;
  deviceId: string;
  defaultCountry?: string;
  locale?: string;
  fetchTimeoutMs?: number;
  minRefreshIntervalMs?: number;
  storage: AtelierStorageAdapter;
  fetchImpl: typeof fetch;
  onStateChange?: (state: {
    config: AtelierClientConfig;
    pendingConfig: AtelierClientConfig | null;
    status: AtelierSyncStatus;
    qaCountry: string | null;
  }) => void;
}

export function createAtelierSyncClient(deps: AtelierSyncClientDeps) {
  const cleanBase = deps.baseUrl.replace(/\/+$/, '');
  const cacheKey = `atelier_cfg_${deps.appSlug}_${deps.env}`;
  const etagKey = `atelier_etag_${deps.appSlug}_${deps.env}`;
  const localeKey = `atelier_locale_${deps.appSlug}_${deps.env}`;
  const timeoutMs = Math.max(200, Math.min(3000, deps.fetchTimeoutMs ?? 3000));
  const minIntervalMs =
    deps.minRefreshIntervalMs ??
    (deps.env === 'production' ? 12 * 60 * 60 * 1000 : 15_000);

  let config: AtelierClientConfig = BUNDLED_ATELIER_DEFAULTS;
  let pendingConfig: AtelierClientConfig | null = null;
  let status: AtelierSyncStatus = 'default';
  let qaCountry: string | null = null;
  let activeLocale = (deps.locale || 'en').trim().toLowerCase() || 'en';
  let lastFetchedAt = 0;

  const emit = () => {
    deps.onStateChange?.({ config, pendingConfig, status, qaCountry });
  };

  async function init(opts?: { awaitFetch?: boolean }): Promise<AtelierClientConfig> {
    try {
      const savedLocale = await deps.storage.getItem(localeKey);
      if (savedLocale && savedLocale.trim().length > 0) {
        activeLocale = savedLocale.trim().toLowerCase();
      }
      const cachedRaw = await deps.storage.getItem(cacheKey);
      if (cachedRaw) {
        const parsed = safeParseConfig(cachedRaw);
        if (parsed) {
          config = parsed;
          status = 'cached';
          emit();
        }
      }
    } catch {
      // Keep bundled defaults safely
    }

    if (opts?.awaitFetch) {
      await refresh({ force: true, applyImmediately: true });
    } else {
      void refresh({ force: true, applyImmediately: true });
    }
    return config;
  }

  async function refresh(opts?: {
    force?: boolean;
    applyImmediately?: boolean;
    country?: string;
    locale?: string;
  }): Promise<AtelierSyncStatus> {
    const now = Date.now();
    if (!opts?.force && now - lastFetchedAt < minIntervalMs) {
      return status;
    }
    lastFetchedAt = now;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const etag = await deps.storage.getItem(etagKey);
      const qs = new URLSearchParams({
        env: deps.env,
        locale: (opts?.locale || activeLocale || 'en').trim().toLowerCase(),
        platform: deps.platform,
        appVersion: deps.appVersion,
        deviceId: deps.deviceId,
        country: (opts?.country || deps.defaultCountry || 'PK').toUpperCase(),
      });
      if (deps.env === 'staging' && qaCountry) {
        qs.set('qa_country', qaCountry);
      }

      const res = await deps.fetchImpl(
        `${cleanBase}/api/v1/config/${deps.appSlug}?${qs.toString()}`,
        {
          method: 'GET',
          headers: {
            'x-api-key': deps.apiKey,
            ...(etag ? { 'If-None-Match': etag } : {}),
          },
          ...(deps.env === 'staging' || opts?.force
            ? { cache: 'no-store' as RequestCache }
            : {}),
          signal: controller.signal,
        },
      );

      clearTimeout(timer);

      if (res.status === 304) {
        status = 'not_modified';
        emit();
        return status;
      }

      if (res.ok) {
        const text = await res.text();
        const parsed = safeParseConfig(text);
        if (parsed) {
          const nextEtag = res.headers.get('etag');
          if (nextEtag) {
            await deps.storage.setItem(etagKey, nextEtag);
          }
          await deps.storage.setItem(cacheKey, text);
          if (opts?.applyImmediately) {
            config = parsed;
            pendingConfig = null;
          } else {
            pendingConfig = parsed;
          }
          status = 'updated';
          emit();
          return status;
        }
      }

      status = 'offline';
      emit();
      return status;
    } catch {
      clearTimeout(timer);
      status = 'offline';
      emit();
      return status;
    }
  }

  function applyPendingUpdateAtSafeBoundary(): boolean {
    if (!pendingConfig) return false;
    config = pendingConfig;
    pendingConfig = null;
    emit();
    return true;
  }

  async function setStagingQaCountry(iso2OrNull: string | null): Promise<boolean> {
    // Strictly disabled in production builds
    if (deps.env !== 'staging') {
      return false;
    }
    const clean = iso2OrNull?.trim().toUpperCase() || null;
    qaCountry = clean && /^[A-Z]{2}$/.test(clean) ? clean : null;
    await deps.storage.setItem(etagKey, '');
    await refresh({ force: true, applyImmediately: true });
    return true;
  }

  async function setLocale(nextLocale: string): Promise<AtelierSyncStatus> {
    const clean = nextLocale.trim().toLowerCase() || 'en';
    activeLocale = clean;
    try {
      await deps.storage.setItem(localeKey, clean);
      await deps.storage.setItem(etagKey, '');
    } catch {
      // Proceed with live refresh even if storage write fails
    }
    return refresh({ force: true, applyImmediately: true, locale: clean });
  }

  return {
    init,
    refresh,
    applyPendingUpdateAtSafeBoundary,
    setStagingQaCountry,
    setLocale,
    getLocale: () => activeLocale,
    getState: () => ({ config, pendingConfig, status, qaCountry }),
  };
}
