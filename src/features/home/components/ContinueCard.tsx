// src/components/ContinueCard.tsx
// Refined Luxury Glassmorphic Continue Reading Card with Progress Bar & Arabic Calligraphy

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { AnimatedPressable } from '../../../shared/components/AnimatedPressable';
import { StarBadge } from '../../../shared/components/StarBadge';
import { typography } from '../../../shared/theme/typography';
import { useAtelierStore } from '../../../shared/services/atelierConfig';
import { quranRepository } from '../../quran';

interface ContinueCardProps {
  surahNumber: number | null;
  ayahNumber: number | null;
  onPress: () => void;
}

export const ContinueCard: React.FC<ContinueCardProps> = ({
  surahNumber,
  ayahNumber,
  onPress,
}) => {
  const {
    isDark,
    colors,
    typographyTokens,
    shapeTokens,
    elevationStyle,
    hasRemoteTheme,
  } = useTheme();
  const startLabel = useAtelierStore((s) =>
    s.getString('home.start_label', 'START RECITATION')
  );
  const startSurahLabel = useAtelierStore((s) =>
    s.getString('home.start_surah', 'Surah Al-Fatihah')
  );
  const startSubtitleLabel = useAtelierStore((s) =>
    s.getString('home.start_subtitle', 'The Opening · 7 Verses')
  );
  const continueLabel = useAtelierStore((s) =>
    s.getString('home.continue_label', 'CONTINUE READING')
  );

  const isInitial = !surahNumber || !ayahNumber;
  const surahMeta = surahNumber ? quranRepository.getSurahMeta(surahNumber) : null;
  const totalAyahs = surahMeta?.ayahCount || 1;
  const currentAyah = ayahNumber || 1;
  const pageNumber =
    surahNumber && ayahNumber
      ? quranRepository.getPageForAyah(surahNumber, ayahNumber)
      : null;

  // Reading progress calculation
  const progressRatio = Math.min(1, Math.max(0, currentAyah / totalAyahs));
  const progressPercent = Math.round(progressRatio * 100);

  // Dynamic Theme Palette synced with Atelier surface, text, typography, shape & elevation
  const scaleFactor = typographyTokens.fontScaleRatio;
  const headingScaleRatio = typographyTokens.scale / 1.2;

  const cardBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(9, 32, 23, 0.90)'
      : 'rgba(255, 255, 255, 0.95)';
  const cardBorder = colors.border;
  const labelColor = colors.primary;
  const textColor = colors.text;
  const textMutedColor = colors.textMuted;
  const arabicColor = isDark ? colors.secondary : colors.primary;

  const actionBg = colors.surfaceVariant;
  const actionBorder = colors.border;
  const actionColor = colors.primary;

  const progressTrackBg = colors.surfaceVariant;
  const progressFillColor = colors.primary;

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderColor: cardBorder,
          borderRadius: shapeTokens.radiusLg,
          shadowColor: isDark ? '#000000' : '#042317',
          ...elevationStyle,
        },
      ]}
    >
      {isInitial ? (
        /* Initial State: Prompt to start with Surah Al-Fatihah */
        <View style={styles.initialContent}>
          <View
            style={[
              styles.iconOuterRing,
              {
                backgroundColor: actionBg,
                borderColor: actionBorder,
                borderRadius: shapeTokens.radiusMd,
              },
            ]}
          >
            <Ionicons name="book-outline" size={22} color={actionColor} />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.metaLabelRow}>
              <View style={[styles.dot, { backgroundColor: labelColor }]} />
              <Text
                style={[
                  styles.labelContinue,
                  {
                    color: labelColor,
                    fontFamily: typographyTokens.fontFamily,
                    fontSize: Math.round(10 * scaleFactor * 10) / 10,
                  },
                ]}
              >
                {startLabel}
              </Text>
            </View>
            <Text
              style={[
                styles.startReadingTitle,
                {
                  color: textColor,
                  fontFamily: typographyTokens.headingFamily,
                  fontWeight: typographyTokens.headingWeight,
                  fontSize: Math.round(16 * scaleFactor * headingScaleRatio * 10) / 10,
                },
              ]}
            >
              {startSurahLabel}
            </Text>
            <Text
              style={[
                styles.startReadingSub,
                {
                  color: textMutedColor,
                  fontFamily: typographyTokens.fontFamily,
                  fontSize: Math.round(12.5 * scaleFactor * 10) / 10,
                },
              ]}
            >
              {startSubtitleLabel}
            </Text>
          </View>

          <View
            style={[
              styles.actionButton,
              {
                backgroundColor: actionBg,
                borderColor: actionBorder,
                borderRadius: shapeTokens.radiusMd,
              },
            ]}
          >
            <Ionicons name="play" size={15} color={actionColor} style={{ marginLeft: 2 }} />
          </View>
        </View>
      ) : (
        /* Active State: Full Surah Info + Arabic Name + Progress Bar + Resume */
        <View style={styles.activeContainer}>
          <View style={styles.activeTopRow}>
            {/* Surah Number Star Badge */}
            <StarBadge number={surahNumber!} size={42} />

            {/* Central Information */}
            <View style={styles.textContainer}>
              {/* Category Pill / Tag */}
              <View style={styles.metaLabelRow}>
                <View style={[styles.dot, { backgroundColor: labelColor }]} />
                <Text
                  style={[
                    styles.labelContinue,
                    {
                      color: labelColor,
                      fontFamily: typographyTokens.fontFamily,
                      fontSize: Math.round(10 * scaleFactor * 10) / 10,
                    },
                  ]}
                >
                  {continueLabel}
                </Text>
                <Text
                  style={[
                    styles.pctBadge,
                    {
                      color: labelColor,
                      fontFamily: typographyTokens.fontFamily,
                      fontSize: Math.round(10 * scaleFactor * 10) / 10,
                    },
                  ]}
                >
                  {progressPercent}%
                </Text>
              </View>

              {/* Surah Names (English + Arabic Calligraphy) */}
              <View style={styles.nameRow}>
                <Text
                  style={[
                    styles.surahName,
                    {
                      color: textColor,
                      fontFamily: typographyTokens.headingFamily,
                      fontWeight: typographyTokens.headingWeight,
                      fontSize: Math.round(15.5 * scaleFactor * headingScaleRatio * 10) / 10,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {surahMeta?.nameEnglish || `Surah ${surahNumber}`}
                </Text>

                {surahMeta?.nameArabic && (
                  <Text
                    style={[
                      styles.surahArabicName,
                      {
                        color: arabicColor,
                        fontFamily: typography.fontFamily.surahTitle,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {surahMeta.nameArabic}
                  </Text>
                )}
              </View>

              {/* Ayah & Page information */}
              <Text
                style={[
                  styles.ayahInfo,
                  {
                    color: textMutedColor,
                    fontFamily: typographyTokens.fontFamily,
                    fontSize: Math.round(12 * scaleFactor * 10) / 10,
                  },
                ]}
                numberOfLines={1}
              >
                Ayah {currentAyah} of {totalAyahs} {pageNumber ? ` · Page ${pageNumber}` : ''}
              </Text>
            </View>

            {/* Action Play / Resume Button */}
            <View
              style={[
                styles.actionButton,
                {
                  backgroundColor: actionBg,
                  borderColor: actionBorder,
                  borderRadius: shapeTokens.radiusMd,
                },
              ]}
            >
              <Ionicons name="play" size={15} color={actionColor} style={{ marginLeft: 2 }} />
            </View>
          </View>

          {/* Thin Progress Track with Rounded Endcaps */}
          <View style={styles.progressSection}>
            <View
              style={[
                styles.progressTrack,
                {
                  backgroundColor: progressTrackBg,
                  borderRadius: shapeTokens.radiusSm,
                },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(4, progressPercent)}%`,
                    backgroundColor: progressFillColor,
                    borderRadius: shapeTokens.radiusSm,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1.2,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  initialContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconOuterRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startReadingTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  startReadingSub: {
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: '500',
  },
  activeContainer: {
    width: '100%',
  },
  activeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
    justifyContent: 'center',
  },
  metaLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  labelContinue: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  pctBadge: {
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 'auto',
    letterSpacing: 0.5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  surahName: {
    fontSize: 15.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  surahArabicName: {
    fontSize: 18,
    lineHeight: 26,
    marginLeft: 8,
    includeFontPadding: true,
  },
  ayahInfo: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginTop: 11,
    paddingHorizontal: 2,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
