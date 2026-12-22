// src/shared/components/FirstRunFlowOverlay.tsx
// Epic Islamic-Editorial First-Run Flow screens (Paywall -> Language -> Onboarding) for Noor-ul-Quran

import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAtelierStore } from '../services/atelierConfig';
import { useTheme } from '../theme/ThemeProvider';

export type FirstRunScreen = 'paywall' | 'language' | 'onboarding';

interface FirstRunFlowOverlayProps {
  /** When set (e.g. from Q9 Console Live Flow Preview), locks to that screen. */
  forcedScreen?: FirstRunScreen | null;
  forcedOnboardingIndex?: number;
  onComplete: () => void;
}

const LANGUAGE_LABELS: Record<
  string,
  {
    label: string;
    native: string;
    badge: string;
    rtl: boolean;
    subtitle: string;
    selectedLabel: string;
    continueLabel: string;
    skipLabel: string;
    stepLabel: string;
    nextLabel: string;
    doneLabel: string;
  }
> = {
  en: {
    label: 'English',
    native: 'English',
    badge: 'EN',
    rtl: false,
    subtitle: 'Select your preferred reading & interface language.',
    selectedLabel: 'Selected',
    continueLabel: 'Continue',
    skipLabel: 'Skip',
    stepLabel: 'LANGUAGE',
    nextLabel: 'Next',
    doneLabel: 'Get Started',
  },
  ur: {
    label: 'Urdu',
    native: 'اردو',
    badge: 'اردو',
    rtl: true,
    subtitle: 'اپنی پسندیدہ زبان منتخب کریں۔',
    selectedLabel: 'منتخب',
    continueLabel: 'جاری رکھیں',
    skipLabel: 'چھوڑ دیں',
    stepLabel: 'زبان کا انتخاب',
    nextLabel: 'اگلا',
    doneLabel: 'شروع کریں',
  },
  ar: {
    label: 'Arabic',
    native: 'العربية',
    badge: 'ع',
    rtl: true,
    subtitle: 'اختر لغتك المفضلة للقراءة والواجهة.',
    selectedLabel: 'محدد',
    continueLabel: 'متابعة',
    skipLabel: 'تخطي',
    stepLabel: 'اللغة',
    nextLabel: 'التالي',
    doneLabel: 'ابدأ الآن',
  },
  hi: {
    label: 'Hindi',
    native: 'हिन्दी',
    badge: 'हि',
    rtl: false,
    subtitle: 'अपनी पसंदीदा भाषा चुनें।',
    selectedLabel: 'चयनित',
    continueLabel: 'जारी रखें',
    skipLabel: 'छोड़ें',
    stepLabel: 'भाषा',
    nextLabel: 'आगे',
    doneLabel: 'शुरू करें',
  },
  bn: {
    label: 'Bengali',
    native: 'বাংলা',
    badge: 'বা',
    rtl: false,
    subtitle: 'আপনার পছন্দের ভাষা নির্বাচন করুন।',
    selectedLabel: 'নির্বাচিত',
    continueLabel: 'চালিয়ে যান',
    skipLabel: 'এড়িয়ে যান',
    stepLabel: 'ভাষা',
    nextLabel: 'পরবর্তী',
    doneLabel: 'শুরু করুন',
  },
  tr: {
    label: 'Turkish',
    native: 'Türkçe',
    badge: 'TR',
    rtl: false,
    subtitle: 'Tercih ettiğiniz dili seçin.',
    selectedLabel: 'Seçildi',
    continueLabel: 'Devam Et',
    skipLabel: 'Geç',
    stepLabel: 'DİL',
    nextLabel: 'İleri',
    doneLabel: 'Başla',
  },
  id: {
    label: 'Indonesian',
    native: 'Bahasa Indonesia',
    badge: 'ID',
    rtl: false,
    subtitle: 'Pilih bahasa pilihan Anda.',
    selectedLabel: 'Dipilih',
    continueLabel: 'Lanjutkan',
    skipLabel: 'Lewati',
    stepLabel: 'BAHASA',
    nextLabel: 'Lanjut',
    doneLabel: 'Mulai',
  },
};

const ONBOARDING_FALLBACK_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  'book-outline',
  'bookmark-outline',
  'moon-outline',
];

function formatPlanLabel(productId: string): string {
  return productId
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function isRemoteHttpUrl(url: string | undefined | null): url is string {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
}

function OrnamentDivider({ color }: { color: string }) {
  return (
    <View style={styles.dividerRow}>
      <View style={[styles.dividerLine, { backgroundColor: `${color}55` }]} />
      <View style={[styles.dividerDiamond, { backgroundColor: color }]} />
      <View style={[styles.dividerLine, { backgroundColor: `${color}55` }]} />
    </View>
  );
}

function AmbientBackdrop({
  bg,
  isDark,
}: {
  bg: string;
  isDark: boolean;
}) {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Image
        source={require('../../../assets/loading.png')}
        style={[
          styles.ambientImg,
          { opacity: isDark ? 0.14 : 0.24 },
        ]}
        resizeMode="cover"
      />
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: isDark
              ? 'rgba(14, 12, 10, 0.84)'
              : 'rgba(248, 244, 236, 0.78)',
          },
        ]}
      />
      <View
        style={[
          styles.topGlowArc,
          {
            backgroundColor: isDark
              ? 'rgba(201, 144, 35, 0.10)'
              : 'rgba(27, 127, 92, 0.08)',
          },
        ]}
      />
      <View
        style={[
          styles.baseTint,
          { backgroundColor: bg, opacity: 0.06 },
        ]}
      />
    </View>
  );
}

export const FirstRunFlowOverlay: React.FC<FirstRunFlowOverlayProps> = ({
  forcedScreen = null,
  forcedOnboardingIndex = 0,
  onComplete,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const flow = useAtelierStore((s) => s.config.flow);
  const isPaidUser = useAtelierStore((s) => s.isPaidUser);
  const storeLocale = useAtelierStore((s) => s.selectedLocale);
  const setAppLocale = useAtelierStore((s) => s.setLocale);
  const resolveFlowText = useAtelierStore((s) => s.resolveFlowText);

  const onboardingScreens = useMemo(
    () => (Array.isArray(flow?.onboarding) ? flow!.onboarding! : []),
    [flow?.onboarding],
  );
  const languageOptions = useMemo(() => {
    const opts = flow?.language?.options;
    return Array.isArray(opts) && opts.length > 0 ? opts : ['en', 'ur', 'ar'];
  }, [flow?.language?.options]);

  const initialStep: FirstRunScreen = !isPaidUser ? 'paywall' : 'language';
  const [step, setStep] = useState<FirstRunScreen>(initialStep);
  const [selectedLang, setSelectedLang] = useState<string>(
    storeLocale || flow?.language?.preselected || languageOptions[0] || 'en',
  );
  const [onboardingIdx, setOnboardingIdx] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    flow?.paywall?.highlightedPlan ||
      flow?.paywall?.productIds?.[0] ||
      'pro_yearly',
  );

  // Respect Paywall close button delay (0..5s)
  const closeDelaySec = Math.max(
    0,
    Math.min(5, Number(flow?.paywall?.closeDelaySec ?? 0)),
  );
  const [closeCountdown, setCloseCountdown] = useState(closeDelaySec);

  const activeScreen: FirstRunScreen = forcedScreen ?? step;
  const activeOnboardingIdx = forcedScreen
    ? Math.max(
        0,
        Math.min(Math.max(0, onboardingScreens.length - 1), forcedOnboardingIndex),
      )
    : onboardingIdx;

  useEffect(() => {
    if (flow?.language?.preselected && !forcedScreen) {
      setSelectedLang(flow.language.preselected);
    }
  }, [flow?.language?.preselected, forcedScreen]);

  useEffect(() => {
    if (flow?.paywall?.highlightedPlan) {
      setSelectedPlanId(flow.paywall.highlightedPlan);
    }
  }, [flow?.paywall?.highlightedPlan]);

  useEffect(() => {
    if (activeScreen !== 'paywall') {
      setCloseCountdown(0);
      return;
    }
    if (closeDelaySec <= 0 || forcedScreen === 'paywall') {
      setCloseCountdown(0);
      return;
    }
    setCloseCountdown(closeDelaySec);
    const id = setInterval(() => {
      setCloseCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeScreen, closeDelaySec, forcedScreen]);

  const accent = colors.primary || '#1B7F5C';
  const gold = colors.secondary || '#C99023';
  const surface = colors.card || (isDark ? '#1A1714' : '#FFFFFF');
  const bg = colors.background || (isDark ? '#12100E' : '#F4EEE4');
  const border = colors.border || (isDark ? '#342E28' : '#E1D7C6');
  const ink = colors.text || (isDark ? '#F3EDE4' : '#231D17');
  const muted = colors.textMuted || (isDark ? '#B8AEA0' : '#6F655A');
  const onAccent = colors.onPrimary || '#FFFFFF';

  const activeLangMeta =
    LANGUAGE_LABELS[selectedLang.toLowerCase()] ?? LANGUAGE_LABELS.en!;

  function advanceFromPaywall() {
    if (forcedScreen) return;
    setStep('language');
  }

  function handleSelectLanguage(code: string) {
    const clean = code.trim().toLowerCase();
    setSelectedLang(clean);
    void setAppLocale(clean);
  }

  function advanceFromLanguage() {
    if (forcedScreen) return;
    void setAppLocale(selectedLang);
    if (onboardingScreens.length > 0) {
      setOnboardingIdx(0);
      setStep('onboarding');
    } else {
      onComplete();
    }
  }

  function advanceFromOnboarding() {
    if (forcedScreen) return;
    if (activeOnboardingIdx + 1 < onboardingScreens.length) {
      setOnboardingIdx(activeOnboardingIdx + 1);
    } else {
      onComplete();
    }
  }

  const topPad = Math.max(insets.top, Platform.OS === 'web' ? 14 : 12) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 10;

  // ==========================
  // 1. PAYWALL (EPIC EDITION)
  // ==========================
  if (activeScreen === 'paywall') {
    const pw = flow?.paywall;
    const title =
      resolveFlowText(pw?.title, selectedLang) || 'Unlock Noor-ul-Quran Pro';
    const subtitle =
      resolveFlowText(pw?.subtitle, selectedLang) ||
      'Enjoy an uninterrupted, ad-free recitation experience.';
    const ctaText =
      resolveFlowText(pw?.buttonText, selectedLang) || activeLangMeta.continueLabel;
    const bullets = Array.isArray(pw?.bullets) ? pw!.bullets! : [];
    const productIds =
      Array.isArray(pw?.productIds) && pw!.productIds!.length > 0
        ? pw!.productIds!
        : ['pro_yearly', 'pro_monthly'];
    const highlighted = pw?.highlightedPlan || productIds[0];

    return (
      <View style={[styles.overlay, { backgroundColor: bg }]}>
        <AmbientBackdrop bg={bg} isDark={isDark} />
        <View
          style={[
            styles.inner,
            { paddingTop: topPad, paddingBottom: bottomPad },
          ]}
        >
          <View style={styles.topRow}>
            <View
              style={[
                styles.crestPill,
                { backgroundColor: `${gold}20`, borderColor: `${gold}66` },
              ]}
            >
              <Ionicons name="star" size={11} color={gold} />
              <Text style={[styles.crestPillText, { color: gold }]}>
                NOOR PRO
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close paywall"
              disabled={closeCountdown > 0 && !forcedScreen}
              onPress={advanceFromPaywall}
              style={[
                styles.closeBtn,
                {
                  borderColor: border,
                  backgroundColor: surface,
                  opacity: closeCountdown > 0 && !forcedScreen ? 0.55 : 1,
                },
              ]}
            >
              {closeCountdown > 0 && !forcedScreen ? (
                <Text style={[styles.countdownText, { color: ink }]}>
                  {closeCountdown}
                </Text>
              ) : (
                <Ionicons name="close" size={18} color={ink} />
              )}
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
          >
            {isRemoteHttpUrl(pw?.imageUrl) ? (
              <Image
                source={{ uri: pw!.imageUrl!.trim() }}
                style={[styles.heroImage, { borderColor: `${gold}55` }]}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.medallionOuter}>
                <View
                  style={[
                    styles.medallionRing,
                    { borderColor: `${gold}70`, backgroundColor: `${gold}14` },
                  ]}
                >
                  <View
                    style={[
                      styles.medallionCore,
                      { backgroundColor: surface, borderColor: `${accent}45` },
                    ]}
                  >
                    <Image
                      source={require('../../../assets/logo/logo_app2.png')}
                      style={styles.heroLogo}
                      resizeMode="contain"
                    />
                  </View>
                </View>
              </View>
            )}

            <Text style={[styles.heading, { color: ink }]}>{title}</Text>
            <OrnamentDivider color={gold} />
            <Text style={[styles.subheading, { color: muted }]}>{subtitle}</Text>

            {bullets.length > 0 ? (
              <View
                style={[
                  styles.benefitsCard,
                  { backgroundColor: surface, borderColor: border },
                ]}
              >
                {bullets.slice(0, 5).map((b, i) => {
                  const text = resolveFlowText(b, selectedLang);
                  if (!text) return null;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.bulletRow,
                        i > 0 && {
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: border,
                          paddingTop: 10,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.bulletIconWrap,
                          { backgroundColor: `${accent}18` },
                        ]}
                      >
                        <Ionicons name="checkmark" size={14} color={accent} />
                      </View>
                      <Text style={[styles.bulletText, { color: ink }]}>
                        {text}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            <View style={styles.plansWrap}>
              {productIds.map((pid) => {
                const isSelected = pid === selectedPlanId;
                const isHighlighted = pid === highlighted;
                return (
                  <Pressable
                    key={pid}
                    onPress={() => setSelectedPlanId(pid)}
                    style={({ pressed }) => [
                      styles.planCard,
                      {
                        backgroundColor: isSelected ? `${accent}14` : surface,
                        borderColor: isSelected
                          ? accent
                          : isHighlighted
                            ? `${gold}75`
                            : border,
                        borderWidth: isSelected ? 2 : 1,
                        transform: [{ scale: pressed ? 0.985 : 1 }],
                      },
                    ]}
                  >
                    <View style={styles.planLeft}>
                      <View style={styles.planTitleRow}>
                        <Text style={[styles.planName, { color: ink }]}>
                          {formatPlanLabel(pid)}
                        </Text>
                        {isHighlighted ? (
                          <View
                            style={[
                              styles.bestValueBadge,
                              { backgroundColor: gold },
                            ]}
                          >
                            <Text style={styles.bestValueText}>BEST VALUE</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={[styles.planMeta, { color: muted }]}>
                        {pid} · Price from Google Play Billing
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.radioOuter,
                        {
                          borderColor: isSelected ? accent : border,
                          backgroundColor: isSelected ? accent : 'transparent',
                        },
                      ]}
                    >
                      {isSelected ? (
                        <Ionicons name="checkmark" size={14} color={onAccent} />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.policyNote, { color: muted }]}>
              Localized price, billing period, and trial terms are supplied directly by Google Play Billing on device.
            </Text>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={advanceFromPaywall}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: accent,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: onAccent }]}>
                {ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={onAccent} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // ==========================
  // 2. LANGUAGE (EPIC EDITION)
  // ==========================
  if (activeScreen === 'language') {
    const langTitle =
      resolveFlowText(flow?.language?.title, selectedLang) ||
      (selectedLang === 'ur'
        ? 'زبان منتخب کریں'
        : selectedLang === 'ar'
          ? 'اختر اللغة'
          : 'Choose your language');

    return (
      <View style={[styles.overlay, { backgroundColor: bg }]}>
        <AmbientBackdrop bg={bg} isDark={isDark} />
        <View
          style={[
            styles.inner,
            { paddingTop: topPad, paddingBottom: bottomPad },
          ]}
        >
          <View style={styles.topRow}>
            <View
              style={[
                styles.crestPill,
                { backgroundColor: `${accent}16`, borderColor: `${accent}45` },
              ]}
            >
              <Ionicons name="globe-outline" size={12} color={accent} />
              <Text style={[styles.crestPillText, { color: accent }]}>
                {activeLangMeta.stepLabel}
              </Text>
            </View>
            {!forcedScreen ? (
              <Pressable onPress={advanceFromLanguage}>
                <Text style={[styles.skipText, { color: muted }]}>
                  {activeLangMeta.skipLabel}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.medallionOuter}>
              <View
                style={[
                  styles.medallionRing,
                  { borderColor: `${gold}70`, backgroundColor: `${gold}14` },
                ]}
              >
                <View
                  style={[
                    styles.medallionCore,
                    { backgroundColor: surface, borderColor: `${accent}45` },
                  ]}
                >
                  <Image
                    source={require('../../../assets/logo/logo_app2.png')}
                    style={styles.heroLogo}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </View>

            <Text style={[styles.heading, { color: ink }]}>{langTitle}</Text>
            <OrnamentDivider color={gold} />
            <Text style={[styles.subheading, { color: muted }]}>
              {activeLangMeta.subtitle}
            </Text>

            <View style={styles.plansWrap}>
              {languageOptions.map((code) => {
                const norm = code.toLowerCase();
                const info = LANGUAGE_LABELS[norm] ?? {
                  label: code.toUpperCase(),
                  native: code.toUpperCase(),
                  badge: code.slice(0, 2).toUpperCase(),
                  rtl: false,
                  subtitle: '',
                  selectedLabel: 'Selected',
                  continueLabel: 'Continue',
                  skipLabel: 'Skip',
                  stepLabel: 'LANGUAGE',
                  nextLabel: 'Next',
                  doneLabel: 'Get Started',
                };
                const isSelected = norm === selectedLang.toLowerCase();
                return (
                  <Pressable
                    key={code}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => handleSelectLanguage(code)}
                    style={({ pressed }) => [
                      styles.langCard,
                      {
                        backgroundColor: isSelected ? `${accent}16` : surface,
                        borderColor: isSelected ? accent : border,
                        borderWidth: isSelected ? 2 : 1,
                        transform: [{ scale: pressed ? 0.985 : 1 }],
                      },
                    ]}
                  >
                    <View style={styles.langLeft}>
                      <View
                        style={[
                          styles.langBadge,
                          {
                            backgroundColor: isSelected ? accent : `${accent}15`,
                            borderColor: isSelected ? `${gold}80` : `${accent}25`,
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.langBadgeText,
                            { color: isSelected ? onAccent : accent },
                          ]}
                        >
                          {info.badge}
                        </Text>
                      </View>
                      <View style={styles.langTextWrap}>
                        <View style={styles.planTitleRow}>
                          <Text style={[styles.planName, { color: ink }]}>
                            {info.label}
                          </Text>
                          {info.rtl ? (
                            <View
                              style={[
                                styles.rtlPill,
                                { backgroundColor: `${gold}22` },
                              ]}
                            >
                              <Text style={[styles.rtlPillText, { color: gold }]}>
                                RTL
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={[styles.planMeta, { color: muted }]}>
                          {info.native} · {code.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.langRight}>
                      {isSelected ? (
                        <View
                          style={[
                            styles.selectedPill,
                            { backgroundColor: accent },
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectedPillText,
                              { color: onAccent },
                            ]}
                          >
                            {info.selectedLabel}
                          </Text>
                        </View>
                      ) : null}
                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isSelected ? accent : muted}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={advanceFromLanguage}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: accent,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: onAccent }]}>
                {activeLangMeta.continueLabel}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={onAccent} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // ==========================
  // 3. ONBOARDING STEPS (EPIC)
  // ==========================
  const totalScreens = Math.max(1, onboardingScreens.length);
  const progressPct = Math.round(
    ((activeOnboardingIdx + 1) / totalScreens) * 100,
  );
  const current = onboardingScreens[activeOnboardingIdx] ?? {
    title: { en: 'Welcome to Noor-ul-Quran' },
    description: {
      en: 'Read, bookmark, and reflect with complete offline support.',
    },
    buttonText: { en: 'Get Started' },
  };
  const isLastStep = activeOnboardingIdx + 1 >= totalScreens;
  const obTitle =
    resolveFlowText(current.title, selectedLang) ||
    `Welcome step ${activeOnboardingIdx + 1}`;
  const obDesc = resolveFlowText(current.description, selectedLang) || '';
  const obBtn =
    resolveFlowText(current.buttonText, selectedLang) ||
    (isLastStep ? activeLangMeta.doneLabel : activeLangMeta.nextLabel);
  const fallbackIcon =
    ONBOARDING_FALLBACK_ICONS[
      activeOnboardingIdx % ONBOARDING_FALLBACK_ICONS.length
    ] ?? 'book-outline';

  return (
    <View style={[styles.overlay, { backgroundColor: bg }]}>
      <AmbientBackdrop bg={bg} isDark={isDark} />
      <View
        style={[
          styles.inner,
          { paddingTop: topPad, paddingBottom: bottomPad },
        ]}
      >
        <View style={styles.topRow}>
          <View
            style={[
              styles.crestPill,
              { backgroundColor: `${gold}20`, borderColor: `${gold}60` },
            ]}
          >
            <Text style={[styles.crestPillText, { color: gold }]}>
              STEP {activeOnboardingIdx + 1} OF {totalScreens}
            </Text>
          </View>
          {!forcedScreen ? (
            <Pressable onPress={onComplete}>
              <Text style={[styles.skipText, { color: muted }]}>
                {activeLangMeta.skipLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Sleek Top Progress Track */}
        <View style={[styles.progressTrack, { backgroundColor: `${border}90` }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progressPct}%`, backgroundColor: accent },
            ]}
          />
        </View>

        <View style={styles.obCenter}>
          <View
            style={[
              styles.obFrameCard,
              { backgroundColor: surface, borderColor: `${gold}55` },
            ]}
          >
            {isRemoteHttpUrl(current.imageUrl) ? (
              <Image
                source={{ uri: current.imageUrl!.trim() }}
                style={styles.obImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.obEmblemWrap}>
                <View
                  style={[
                    styles.obOuterRing,
                    { borderColor: `${gold}70`, backgroundColor: `${gold}14` },
                  ]}
                >
                  <View
                    style={[
                      styles.obInnerCircle,
                      { backgroundColor: `${accent}16`, borderColor: `${accent}45` },
                    ]}
                  >
                    <Ionicons name={fallbackIcon} size={52} color={accent} />
                  </View>
                </View>
                <View
                  style={[
                    styles.obBrandRow,
                    { backgroundColor: `${accent}10`, borderColor: `${accent}30` },
                  ]}
                >
                  <Image
                    source={require('../../../assets/logo/logo_app2.png')}
                    style={styles.obMiniLogo}
                    resizeMode="contain"
                  />
                  <Text style={[styles.obBrandText, { color: accent }]}>
                    NOOR-UL-QURAN
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.obCopyCard}>
            <Text style={[styles.heading, { color: ink }]}>{obTitle}</Text>
            <OrnamentDivider color={gold} />
            {obDesc ? (
              <Text style={[styles.subheading, { color: muted }]}>{obDesc}</Text>
            ) : null}
          </View>

          <View style={styles.dotsRow}>
            {Array.from({ length: totalScreens }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  {
                    width: idx === activeOnboardingIdx ? 26 : 8,
                    backgroundColor: idx === activeOnboardingIdx ? accent : `${gold}55`,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            onPress={advanceFromOnboarding}
            style={({ pressed }) => [
              styles.primaryBtn,
              {
                backgroundColor: accent,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: onAccent }]}>
              {obBtn}
            </Text>
            <Ionicons
              name={isLastStep ? 'checkmark-circle-outline' : 'arrow-forward'}
              size={18}
              color={onAccent}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 90,
    overflow: 'hidden',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  ambientImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topGlowArc: {
    position: 'absolute',
    top: -120,
    left: -60,
    right: -60,
    height: 260,
    borderRadius: 200,
  },
  baseTint: {
    ...StyleSheet.absoluteFillObject,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 36,
    marginBottom: 8,
  },
  crestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  crestPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  skipText: {
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: 13,
    fontWeight: '800',
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  scrollBody: {
    alignItems: 'center',
    paddingBottom: 18,
    gap: 10,
  },
  medallionOuter: {
    marginTop: 4,
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  medallionCore: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroLogo: {
    width: 58,
    height: 58,
  },
  heroImage: {
    width: '100%',
    height: 158,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: 124,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerDiamond: {
    width: 6,
    height: 6,
    transform: [{ rotate: '45deg' }],
  },
  heading: {
    fontSize: 23,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subheading: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  benefitsCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginTop: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bulletIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  plansWrap: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  planCard: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  langCard: {
    width: '100%',
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  langBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langBadgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  langTextWrap: {
    flex: 1,
    gap: 2,
  },
  langRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rtlPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  rtlPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  selectedPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  selectedPillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  planLeft: {
    flex: 1,
    gap: 3,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planName: {
    fontSize: 15,
    fontWeight: '700',
  },
  planMeta: {
    fontSize: 11.5,
  },
  bestValueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  bestValueText: {
    color: '#1F180D',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  policyNote: {
    fontSize: 10.5,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 8,
  },
  obCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  obFrameCard: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  obImage: {
    width: '100%',
    height: 230,
  },
  obEmblemWrap: {
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 16,
  },
  obOuterRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  obInnerCircle: {
    width: 102,
    height: 102,
    borderRadius: 51,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  obBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  obMiniLogo: {
    width: 18,
    height: 18,
  },
  obBrandText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  obCopyCard: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  dot: {
    height: 7,
    borderRadius: 999,
  },
  footer: {
    paddingTop: 10,
  },
  primaryBtn: {
    width: '100%',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primaryBtnText: {
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
