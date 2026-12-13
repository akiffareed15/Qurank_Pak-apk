// app/index.tsx
// Professionally Redesigned Home Screen with Islamic Backgrounds & Glassmorphism

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  Platform,
  useWindowDimensions,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeIn,
  ReduceMotion,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/shared/theme/ThemeProvider';
import { useLastReadStore } from '../src/features/reader';
import { useBookmarksStore } from '../src/features/bookmarks';
import { ContinueCard, HomeTile } from '../src/features/home';
import { ThemeToggleButton } from '../src/shared/components/ThemeToggleButton';
import { AtelierBanner } from '../src/shared/components/AtelierBanner';
import { useAtelierStore } from '../src/shared/services/atelierConfig';
import { typography } from '../src/shared/theme/typography';

// Official App Name
export const APP_NAME = 'NOOR-UL-QURAN';

// Original image dimensions (704 x 1520) for strict aspect-ratio containment
const ORIGINAL_IMAGE_WIDTH = 704;
const ORIGINAL_IMAGE_HEIGHT = 1520;
const IMAGE_ASPECT_RATIO = ORIGINAL_IMAGE_WIDTH / ORIGINAL_IMAGE_HEIGHT;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    isDark,
    colors,
    typographyTokens,
    shapeTokens,
    elevationStyle,
    hasRemoteTheme,
  } = useTheme();
  const displayArabicTitle = useAtelierStore((s) =>
    s.getString('home.arabic_title', 'القرآن الكريم')
  );
  const displayAppName = useAtelierStore((s) => {
    const loc = s.config.strings?.locale || 'en';
    const flowTitle =
      s.config.flow?.home?.headerTitle?.[loc] ||
      s.config.flow?.home?.headerTitle?.en;
    if (typeof flowTitle === 'string' && flowTitle.trim().length > 0) {
      return flowTitle;
    }
    return s.getString('app.title', s.getString('app_name', APP_NAME));
  });
  const statsSurahsLabel = useAtelierStore((s) =>
    s.getString('home.stats_surahs', '114 Surahs')
  );
  const statsPagesLabel = useAtelierStore((s) =>
    s.getString('home.stats_pages', '604 Pages')
  );
  const statsJuzLabel = useAtelierStore((s) =>
    s.getString('home.stats_juz', '30 Juz')
  );
  const surahsTileTitle = useAtelierStore((s) =>
    s.getString('home.tile_surahs_title', 'Surahs')
  );
  const surahsTileSubtitle = useAtelierStore((s) =>
    s.getString('home.tile_surahs_subtitle', '114 Chapters')
  );
  const bookmarksTileTitle = useAtelierStore((s) =>
    s.getString('home.tile_bookmarks_title', 'Bookmarks')
  );
  const bookmarksTileSubtitle = useAtelierStore((s) =>
    s.getString('home.tile_bookmarks_subtitle', 'Saved Verses')
  );
  const refreshAtelier = useAtelierStore((s) => s.refresh);
  const surahsEnabled = useAtelierStore((s) => s.isModuleEnabled('surahs', true));
  const bookmarksEnabled = useAtelierStore((s) => s.isModuleEnabled('bookmarks', true));
  const homeFlow = useAtelierStore((s) => s.config.flow?.home);
  const [refreshing, setRefreshing] = useState(false);
  const windowDimensions = useWindowDimensions();
  const screenDimensions = Dimensions.get('screen');
  const screenWidth =
    Platform.OS === 'web'
      ? windowDimensions.width
      : Math.max(screenDimensions.width, windowDimensions.width);
  const screenHeight =
    Platform.OS === 'web'
      ? windowDimensions.height
      : Math.max(screenDimensions.height, windowDimensions.height);

  const lastSurah = useLastReadStore((s) => s.surah);
  const lastAyah = useLastReadStore((s) => s.ayah);
  const bookmarksCount = useBookmarksStore((s) => s.bookmarks.length);

  // Background image based on active theme
  const bgImage = isDark
    ? require('../assets/Home/dark.jpeg')
    : require('../assets/Home/light.jpeg');

  // Dynamic Theme Palette (driven by Atelier Theme tokens with clean defaults)
  const scaleFactor = typographyTokens.fontScaleRatio;
  const headingScaleRatio = typographyTokens.scale / 1.2;
  const textColor = colors.text;
  const appNameColor = colors.primary;

  // Glass / Surface Styling synced with Atelier colors, shape & elevation
  const buttonBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(10, 36, 26, 0.78)'
      : 'rgba(255, 255, 255, 0.94)';
  const buttonBorder = colors.border;
  const buttonIcon = isDark ? colors.secondary : colors.primary;

  const heroCardBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(7, 26, 18, 0.68)'
      : 'rgba(255, 255, 255, 0.88)';
  const heroCardBorder = colors.border;
  const heroCardShadow = isDark ? '#000000' : '#042317';

  const pillBg = hasRemoteTheme
    ? colors.surfaceVariant
    : isDark
      ? 'rgba(10, 36, 26, 0.85)'
      : 'rgba(255, 255, 255, 0.94)';
  const pillBorder = colors.border;
  const pillText = colors.text;
  const pillDotColor = isDark ? colors.secondary : colors.primary;

  const handlePullRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAtelier(true);
    } finally {
      setRefreshing(false);
    }
  };

  const handleContinuePress = () => {
    if (lastSurah && lastAyah) {
      router.push({
        pathname: '/reader/[surah]',
        params: { surah: String(lastSurah), ayah: String(lastAyah) },
      });
    } else {
      router.push({
        pathname: '/reader/[surah]',
        params: { surah: '1' },
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Full-Bleed Edge-to-Edge Islamic Background Artwork (Zero Gaps, Zero Letterboxing) */}
      <View
        style={[
          styles.bgContainer,
          { backgroundColor: colors.background },
        ]}
        pointerEvents="none"
      >
        <Image
          key={isDark ? 'dark-bg' : 'light-bg'}
          source={bgImage}
          style={{
            width: screenWidth,
            height: screenHeight,
            opacity: hasRemoteTheme ? 0.82 : 1,
          }}
          resizeMode="cover"
        />
      </View>

      {/* Responsive Content Scroll View */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16) + 4,
            paddingBottom: Math.max(insets.bottom, 16) + 20,
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handlePullRefresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Top Header Bar: Theme Toggle & Settings (Matching Companion Buttons) */}
        <Animated.View
          entering={FadeIn.duration(400).reduceMotion(ReduceMotion.System)}
          style={styles.topBar}
        >
          {/* Quick Theme Toggle Button */}
          <ThemeToggleButton variant="glass" size={20} />

          {/* Settings Icon Button with Identical Luxury Glass Design */}
          <Pressable
            onPress={() => router.push('/settings')}
            style={({ pressed }) => [
              styles.settingsButton,
              {
                backgroundColor: buttonBg,
                borderColor: buttonBorder,
                borderRadius: shapeTokens.radiusMd,
                ...elevationStyle,
                opacity: pressed ? 0.75 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={20} color={buttonIcon} />
          </Pressable>
        </Animated.View>

        {/* Live Runtime Announcement Banner (Atelier) */}
        <AtelierBanner />

        {/* Main Content Body */}
        <View style={styles.mainBody}>
          {/* Central Branding Section (Framed within Luxury Translucent Glass Card) */}
          <Animated.View
            entering={FadeInDown.duration(600).springify().damping(18).reduceMotion(ReduceMotion.System)}
            style={[
              styles.heroBranding,
              {
                backgroundColor: heroCardBg,
                borderColor: heroCardBorder,
                borderRadius: shapeTokens.radiusLg,
                shadowColor: heroCardShadow,
                ...elevationStyle,
              },
            ]}
          >
            {/* App Logo with Radiant Ambient Halo Backdrop */}
            <View
              style={[
                styles.heroLogoGlow,
                {
                  backgroundColor: isDark
                    ? 'rgba(61, 184, 138, 0.16)'
                    : 'rgba(13, 102, 70, 0.12)',
                  shadowColor: colors.primary,
                },
              ]}
            >
              <View
                style={[
                  styles.heroLogoContainer,
                  {
                    borderColor: isDark
                      ? 'rgba(218, 165, 32, 0.45)'
                      : 'rgba(13, 102, 70, 0.28)',
                    backgroundColor: isDark
                      ? 'rgba(9, 32, 23, 0.95)'
                      : 'rgba(255, 255, 255, 0.98)',
                  },
                ]}
              >
                <Image
                  source={require('../assets/logo/logo_app.png')}
                  style={styles.heroLogo}
                  resizeMode="contain"
                />
              </View>
            </View>

            {/* Arabic Title with High-Visibility Halo Shadow */}
            <Text
              style={[
                styles.heroTitle,
                {
                  color: textColor,
                  fontFamily: typography.fontFamily.amiri,
                  textShadowColor: isDark ? 'rgba(0, 0, 0, 0.75)' : 'rgba(255, 255, 255, 0.98)',
                  textShadowOffset: isDark ? { width: 0, height: 2 } : { width: 0, height: 1 },
                  textShadowRadius: isDark ? 8 : 10,
                },
              ]}
            >
              {displayArabicTitle}
            </Text>

            {/* English Subtitle with Atelier Heading Font, Size & Weight */}
            <Text
              style={[
                styles.appName,
                {
                  color: appNameColor,
                  fontFamily: typographyTokens.headingFamily,
                  fontWeight: typographyTokens.headingWeight,
                  fontSize: Math.round(13 * scaleFactor * headingScaleRatio * 10) / 10,
                  textShadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.92)',
                  textShadowOffset: isDark ? { width: 0, height: 1 } : { width: 0, height: 1 },
                  textShadowRadius: isDark ? 4 : 6,
                },
              ]}
            >
              {displayAppName}
            </Text>

            {/* Unified Quran Stats Pill (Zero Wrapping, Perfect Centering) */}
            <View
              style={[
                styles.statsPill,
                {
                  backgroundColor: pillBg,
                  borderColor: pillBorder,
                  borderRadius: shapeTokens.radiusMd,
                  ...elevationStyle,
                },
              ]}
            >
              <Text
                style={[
                  styles.statsItem,
                  {
                    color: pillText,
                    fontFamily: typographyTokens.fontFamily,
                    fontSize: Math.round(12 * scaleFactor * 10) / 10,
                  },
                ]}
              >
                {statsSurahsLabel}
              </Text>
              <Text style={[styles.statsSeparator, { color: pillDotColor }]}>•</Text>
              <Text
                style={[
                  styles.statsItem,
                  {
                    color: pillText,
                    fontFamily: typographyTokens.fontFamily,
                    fontSize: Math.round(12 * scaleFactor * 10) / 10,
                  },
                ]}
              >
                {statsPagesLabel}
              </Text>
              <Text style={[styles.statsSeparator, { color: pillDotColor }]}>•</Text>
              <Text
                style={[
                  styles.statsItem,
                  {
                    color: pillText,
                    fontFamily: typographyTokens.fontFamily,
                    fontSize: Math.round(12 * scaleFactor * 10) / 10,
                  },
                ]}
              >
                {statsJuzLabel}
              </Text>
            </View>
          </Animated.View>

          {/* Action Cards Container */}
          <View style={styles.cardsContainer}>
            {/* Continue Reading Card with Progress Bar */}
            <Animated.View
              entering={FadeInDown.delay(180)
                .duration(500)
                .springify()
                .damping(16)
                .reduceMotion(ReduceMotion.System)}
              style={styles.cardItem}
            >
              <ContinueCard
                surahNumber={lastSurah}
                ayahNumber={lastAyah}
                onPress={handleContinuePress}
              />
            </Animated.View>

            {/* Live Home Banner from flow.home (when configured in CRM) */}
            {homeFlow?.bannerImageUrl ? (
              <Pressable
                onPress={() => {
                  if (homeFlow.bannerLink) {
                    Linking.openURL(homeFlow.bannerLink).catch(() => {});
                  }
                }}
                style={[
                  styles.flowBannerCard,
                  {
                    borderColor: heroCardBorder,
                    borderRadius: shapeTokens.radiusMd,
                    backgroundColor: heroCardBg,
                  },
                ]}
              >
                <Image
                  source={{ uri: homeFlow.bannerImageUrl }}
                  style={styles.flowBannerImage}
                  resizeMode="cover"
                />
              </Pressable>
            ) : null}

            {/* Navigation Tiles: Surahs & Bookmarks (Module-gated & ordered by flow.home.moduleCardOrder) */}
            {(() => {
              const order = homeFlow?.moduleCardOrder ?? ['surahs', 'bookmarks'];
              const orderedKeys = Array.from(
                new Set([...order, 'surahs', 'bookmarks']),
              ).filter(
                (k) =>
                  (k === 'surahs' && surahsEnabled) ||
                  (k === 'bookmarks' && bookmarksEnabled),
              );
              if (orderedKeys.length === 0) return null;
              return (
                <View style={styles.tilesRow}>
                  {orderedKeys.map((key, idx) =>
                    key === 'surahs' ? (
                      <Animated.View
                        key="surahs"
                        style={styles.tileWrapper}
                        entering={FadeInDown.delay(280 + idx * 80)
                          .duration(500)
                          .springify()
                          .damping(16)
                          .reduceMotion(ReduceMotion.System)}
                      >
                        <HomeTile
                          title={surahsTileTitle}
                          subtitle={surahsTileSubtitle}
                          iconName="book-outline"
                          onPress={() => router.push('/surahs')}
                        />
                      </Animated.View>
                    ) : (
                      <Animated.View
                        key="bookmarks"
                        style={styles.tileWrapper}
                        entering={FadeInDown.delay(280 + idx * 80)
                          .duration(500)
                          .springify()
                          .damping(16)
                          .reduceMotion(ReduceMotion.System)}
                      >
                        <HomeTile
                          title={bookmarksTileTitle}
                          subtitle={
                            bookmarksCount > 0
                              ? `${bookmarksCount} Saved`
                              : bookmarksTileSubtitle
                          }
                          iconName="bookmark-outline"
                          badge={bookmarksCount > 0 ? `${bookmarksCount}` : undefined}
                          onPress={() => router.push('/bookmarks')}
                        />
                      </Animated.View>
                    ),
                  )}
                </View>
              );
            })()}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1612',
  },
  bgContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mainBody: {
    flex: 1,
    justifyContent: 'space-evenly',
    paddingBottom: 12,
  },
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  heroBranding: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 26,
    borderWidth: 1.2,
    marginVertical: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  heroLogoGlow: {
    padding: 5,
    borderRadius: 48,
    marginBottom: 6,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 5,
  },
  heroLogoContainer: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  heroLogo: {
    width: 58,
    height: 58,
  },
  heroTitle: {
    fontSize: 38,
    lineHeight: 58,
    textAlign: 'center',
    paddingVertical: 2,
    fontWeight: '700',
  },
  appName: {
    fontSize: 12.5,
    letterSpacing: 3.5,
    marginTop: 4,
    fontWeight: '800',
  },
  statsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 13,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  statsItem: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  statsSeparator: {
    marginHorizontal: 8,
    fontSize: 11,
    fontWeight: '800',
  },
  cardsContainer: {
    width: '100%',
    marginTop: 8,
    marginBottom: 12,
  },
  cardItem: {
    marginBottom: 12,
  },
  flowBannerCard: {
    width: '100%',
    height: 88,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 12,
  },
  flowBannerImage: {
    width: '100%',
    height: '100%',
  },
  tilesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  tileWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
});
