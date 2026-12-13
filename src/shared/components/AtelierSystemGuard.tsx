// src/shared/components/AtelierSystemGuard.tsx
// Enforces Atelier maintenance mode, kill-switch, and force-update overlays

import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAtelierStore } from '../services/atelierConfig';
import { useTheme } from '../theme/ThemeProvider';

export const AtelierSystemGuard: React.FC = () => {
  const { colors } = useTheme();
  const system = useAtelierStore((s) => s.config.system);

  const isMaintenance = Boolean(system?.maintenance?.active);
  const isKilled = Boolean(system?.killSwitch);
  const isForceUpdate = Boolean(system?.update?.forceUpdate);

  if (!isMaintenance && !isKilled && !isForceUpdate) {
    return null;
  }

  const title = isKilled
    ? 'App Temporarily Unavailable'
    : isMaintenance
      ? 'Scheduled Maintenance'
      : 'Update Required';

  const message = isMaintenance
    ? system?.maintenance?.message ||
      'We are performing scheduled maintenance. Please check back shortly.'
    : isForceUpdate
      ? system?.update?.message ||
        'A new version of Noor-ul-Quran is available. Please update to continue.'
      : 'This version of the app is currently paused. Please check back later.';

  const storeUrl =
    Platform.OS === 'ios'
      ? system?.update?.storeUrls?.ios
      : system?.update?.storeUrls?.android;

  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <Ionicons
            name={isForceUpdate ? 'cloud-download-outline' : 'construct-outline'}
            size={30}
            color={colors.primary}
          />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>

        {isForceUpdate && storeUrl ? (
          <Pressable
            onPress={() => {
              Linking.openURL(storeUrl).catch(() => {});
            }}
            style={[styles.button, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
              Update Now
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
