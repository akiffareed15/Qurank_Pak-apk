// src/shared/components/AtelierBanner.tsx
// Renders active runtime announcements/banners published from Atelier

import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAtelierStore } from '../services/atelierConfig';
import { useTheme } from '../theme/ThemeProvider';

export const AtelierBanner: React.FC = () => {
  const {
    colors,
    isDark,
    typographyTokens,
    shapeTokens,
    elevationStyle,
    hasRemoteTheme,
  } = useTheme();
  const banners = useAtelierStore((s) => s.config.banners);
  const dismissedIds = useAtelierStore((s) => s.dismissedBannerIds);
  const dismissBanner = useAtelierStore((s) => s.dismissBanner);

  const visibleBanners = (banners ?? []).filter(
    (b) => b && b.id && !dismissedIds.includes(b.id) && (b.title || b.body)
  );

  if (visibleBanners.length === 0) return null;

  const banner = visibleBanners[0];
  const ctaLabel = banner.cta?.label ?? banner.ctaLabel;
  const ctaTarget = banner.cta?.target ?? banner.ctaUrl;

  const cardBg = hasRemoteTheme
    ? colors.card
    : isDark
      ? 'rgba(10, 36, 26, 0.88)'
      : 'rgba(255, 255, 255, 0.94)';
  const borderColor = colors.primary;
  const scaleFactor = typographyTokens.fontScaleRatio;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: cardBg,
          borderColor,
          borderRadius: shapeTokens.radiusMd,
          ...elevationStyle,
        },
      ]}
    >
      <View style={styles.content}>
        {banner.title ? (
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontFamily: typographyTokens.headingFamily,
                fontWeight: typographyTokens.headingWeight,
                fontSize: Math.round(13.5 * scaleFactor * 10) / 10,
              },
            ]}
            numberOfLines={2}
          >
            {banner.title}
          </Text>
        ) : null}
        {banner.body ? (
          <Text
            style={[
              styles.body,
              {
                color: colors.textMuted,
                fontFamily: typographyTokens.fontFamily,
                fontSize: Math.round(12 * scaleFactor * 10) / 10,
              },
            ]}
            numberOfLines={3}
          >
            {banner.body}
          </Text>
        ) : null}
        {ctaLabel && ctaTarget ? (
          <Pressable
            onPress={() => {
              Linking.openURL(ctaTarget).catch(() => {});
            }}
            style={[
              styles.ctaButton,
              {
                backgroundColor: colors.primary,
                borderRadius: shapeTokens.radiusFull,
              },
            ]}
          >
            <Text
              style={[
                styles.ctaText,
                {
                  color: colors.onPrimary,
                  fontFamily: typographyTokens.fontFamily,
                },
              ]}
            >
              {ctaLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {banner.dismissible !== false ? (
        <Pressable
          onPress={() => dismissBanner(banner.id)}
          hitSlop={10}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Dismiss banner"
        >
          <Ionicons name="close" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    borderWidth: 1.2,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  body: {
    fontSize: 12,
    lineHeight: 17,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ctaText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  closeBtn: {
    marginLeft: 8,
    padding: 2,
  },
});
