// src/components/HomeTile.tsx
// Refined Luxury Navigation Tile for Surahs & Bookmarks

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { AnimatedPressable } from '../../../shared/components/AnimatedPressable';

interface HomeTileProps {
  title: string;
  subtitle: string;
  iconName: keyof typeof Ionicons.glyphMap;
  badge?: string;
  onPress: () => void;
}

export const HomeTile: React.FC<HomeTileProps> = ({
  title,
  subtitle,
  iconName,
  badge,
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

  const scaleFactor = typographyTokens.fontScaleRatio;
  const headingScaleRatio = typographyTokens.scale / 1.2;

  // Dynamic Theme Palette synced with Atelier surface, text, typography, shape & elevation
  const tileBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(9, 32, 23, 0.88)'
      : 'rgba(255, 255, 255, 0.95)';
  const tileBorder = colors.border;
  const outerHaloBg = colors.surfaceVariant;
  const innerIconBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(61, 184, 138, 0.22)'
      : 'rgba(13, 102, 70, 0.14)';
  const iconColor = colors.primary;
  const textColor = colors.text;
  const textMutedColor = colors.textMuted;

  const badgeBg = colors.surfaceVariant;
  const badgeBorder = colors.border;
  const badgeTextColor = isDark ? colors.secondary : colors.primary;

  const arrowBg = colors.surfaceVariant;
  const arrowBorder = colors.border;
  const arrowColor = isDark ? colors.secondary : colors.primary;

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.tile,
        {
          backgroundColor: tileBg,
          borderColor: tileBorder,
          borderRadius: shapeTokens.radiusLg,
          shadowColor: isDark ? '#000000' : '#042317',
          ...elevationStyle,
        },
      ]}
    >
      {/* Top Row: Double-layer icon on left, counter badge or arrow on right */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.outerHalo,
            { backgroundColor: outerHaloBg, borderRadius: shapeTokens.radiusMd },
          ]}
        >
          <View
            style={[
              styles.innerIconBadge,
              {
                backgroundColor: innerIconBg,
                borderColor: tileBorder,
                borderRadius: shapeTokens.radiusSm,
              },
            ]}
          >
            <Ionicons name={iconName} size={20} color={iconColor} />
          </View>
        </View>

        {badge ? (
          <View
            style={[
              styles.counterBadge,
              {
                backgroundColor: badgeBg,
                borderColor: badgeBorder,
                borderRadius: shapeTokens.radiusSm,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: badgeTextColor,
                  fontFamily: typographyTokens.fontFamily,
                  fontSize: Math.round(11 * scaleFactor * 10) / 10,
                },
              ]}
            >
              {badge}
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.arrowContainer,
              {
                backgroundColor: arrowBg,
                borderColor: arrowBorder,
                borderRadius: shapeTokens.radiusMd,
              },
            ]}
          >
            <Ionicons name="arrow-forward" size={13} color={arrowColor} />
          </View>
        )}
      </View>

      {/* Bottom Text Area with Clean Hierarchy */}
      <View style={styles.textContainer}>
        <Text
          style={[
            styles.title,
            {
              color: textColor,
              fontFamily: typographyTokens.headingFamily,
              fontWeight: typographyTokens.headingWeight,
              fontSize: Math.round(16 * scaleFactor * headingScaleRatio * 10) / 10,
            },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.subtitle,
            {
              color: textMutedColor,
              fontFamily: typographyTokens.fontFamily,
              fontSize: Math.round(12.5 * scaleFactor * 10) / 10,
            },
          ]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    borderRadius: 22,
    borderWidth: 1.2,
    padding: 15,
    justifyContent: 'space-between',
    minHeight: 122,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  outerHalo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  arrowContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    marginTop: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: '600',
  },
});
