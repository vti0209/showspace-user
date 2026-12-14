import React, { useEffect } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_ASSETS } from '../../data/brandAssets';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import {
  speakVietnameseAiVoice,
  stopAiVoiceSpeech,
} from '../../utils/aiVoiceSpeech';
import {
  AI_CONCIERGE_PROFILE,
  AI_QUICK_PROMPTS,
  AiQuickActionId,
} from './aiConciergeEngine';
import { AiVoiceWave } from './AiVoiceWave';

interface WelcomeAiAssistantProps {
  contextLabel?: string;
}

const HOME_SPEECH_ID = 'welcome-home-greeting';

/**
 * Welcoming Talking AI Concierge Banner for the Home Screen.
 * Features Minh Anh's transparent cutout portrait, live Vietnamese TTS voice greeting
 * with animated waveform, and quick prompt chips. Zero nested <button> elements.
 */
export const WelcomeAiAssistant: React.FC<WelcomeAiAssistantProps> = ({
  contextLabel = 'Trang chủ ShowSpace 3D',
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;

  const openAiConcierge = useAppStore((s) => s.openAiConcierge);
  const aiSpeakingId = useAppStore((s) => s.aiSpeakingId);
  const setAiSpeakingId = useAppStore((s) => s.setAiSpeakingId);

  const isSpeakingHere = aiSpeakingId === HOME_SPEECH_ID;

  useEffect(() => {
    return () => {
      if (useAppStore.getState().aiSpeakingId === HOME_SPEECH_ID) {
        stopAiVoiceSpeech();
        useAppStore.getState().setAiSpeakingId(null);
      }
    };
  }, []);

  const handleToggleVoiceGreeting = () => {
    if (isSpeakingHere) {
      stopAiVoiceSpeech();
      setAiSpeakingId(null);
      return;
    }
    const greetingSpeech = `${AI_CONCIERGE_PROFILE.greetingTitle}. ${AI_CONCIERGE_PROFILE.greetingSubtitle} Bạn hãy chọn một gợi ý nhanh bên dưới hoặc bấm trò chuyện ngay nhé!`;
    speakVietnameseAiVoice(HOME_SPEECH_ID, {
      text: greetingSpeech,
      onStart: () => setAiSpeakingId(HOME_SPEECH_ID),
      onEnd: () => {
        if (useAppStore.getState().aiSpeakingId === HOME_SPEECH_ID) {
          setAiSpeakingId(null);
        }
      },
      onError: () => {
        if (useAppStore.getState().aiSpeakingId === HOME_SPEECH_ID) {
          setAiSpeakingId(null);
        }
      },
    });
  };

  const handleOpenChat = (promptId?: AiQuickActionId) => {
    if (isSpeakingHere) {
      stopAiVoiceSpeech();
      setAiSpeakingId(null);
    }
    openAiConcierge({ promptId, contextLabel });
  };

  return (
    <View
      style={styles.card}
      accessibilityLabel="Nhân viên AI chào đón khách hàng ShowSpace 3D"
    >
      {/* Top Row: Cutout Avatar + Greeting + Voice & Chat Actions (sibling buttons only) */}
      <View style={[styles.topRow, isWide && styles.topRowWide]}>
        <View style={styles.identityRow}>
          <View
            style={[
              styles.avatarStage,
              isSpeakingHere && styles.avatarStageSpeaking,
            ]}
          >
            <Image
              source={BRAND_ASSETS.aiConciergeAvatar}
              style={styles.avatarCutout}
              resizeMode="contain"
            />
            <View style={styles.onlineDot} />
            <View style={styles.miniLogoBadge}>
              <Image
                source={BRAND_ASSETS.appLogo}
                style={styles.miniLogoImg}
                resizeMode="contain"
              />
            </View>
          </View>

          <View style={styles.copyCol}>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusPill,
                  isSpeakingHere && styles.statusPillSpeaking,
                ]}
              >
                {isSpeakingHere ? (
                  <AiVoiceWave active tone="teal" />
                ) : (
                  <View style={styles.statusPulse} />
                )}
                <Text style={[TYPOGRAPHY.microTag, styles.statusPillText]}>
                  {isSpeakingHere
                    ? 'MINH ANH ĐANG NÓI...'
                    : `NHÂN VIÊN AI · ${AI_CONCIERGE_PROFILE.statusLabel.toUpperCase()}`}
                </Text>
              </View>
            </View>

            <Text style={[TYPOGRAPHY.cardTitle, styles.greetingTitle]}>
              {AI_CONCIERGE_PROFILE.greetingTitle}
            </Text>
            <Text style={[TYPOGRAPHY.caption, styles.greetingSubtitle]}>
              {AI_CONCIERGE_PROFILE.greetingSubtitle}
            </Text>
          </View>
        </View>

        <View style={[styles.actionsCol, isWide && styles.actionsColWide]}>
          <Pressable
            onPress={handleToggleVoiceGreeting}
            accessibilityRole="button"
            accessibilityLabel={
              isSpeakingHere
                ? 'Dừng giọng nói chào đón của nhân viên AI'
                : 'Nghe nhân viên AI Minh Anh chào đón bằng giọng nói'
            }
            style={({ pressed }) => [
              styles.voiceBtn,
              isSpeakingHere && styles.voiceBtnActive,
              pressed && styles.pressed,
            ]}
          >
            {isSpeakingHere ? (
              <AiVoiceWave active tone="light" />
            ) : (
              <Ionicons
                name="volume-high-outline"
                size={16}
                color={COLORS.tealDeep}
              />
            )}
            <Text
              style={[
                TYPOGRAPHY.caption,
                isSpeakingHere ? styles.voiceBtnTextActive : styles.voiceBtnText,
              ]}
            >
              {isSpeakingHere ? 'Dừng nói' : 'Nghe chào đón'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleOpenChat()}
            accessibilityRole="button"
            accessibilityLabel="Mở khung trò chuyện với nhân viên AI Minh Anh"
            style={({ pressed }) => [
              styles.chatCtaBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="chatbubble-ellipses"
              size={16}
              color={COLORS.onPrimary}
            />
            <Text style={[TYPOGRAPHY.caption, styles.chatCtaText]}>
              Trò chuyện ngay
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Quick Prompt Chips Row */}
      <View style={styles.chipsSection}>
        <Text style={[TYPOGRAPHY.microTag, styles.chipsCaption]}>
          GỢI Ý HỎI NHANH (NHẤN ĐỂ AI TƯ VẤN & ĐỌC TRỰC TIẾP)
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {AI_QUICK_PROMPTS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleOpenChat(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Hỏi nhanh trợ lý AI: ${item.label}`}
              style={({ pressed }) => [
                styles.quickChip,
                pressed && styles.quickChipPressed,
              ]}
            >
              <Ionicons
                name={item.iconName}
                size={14}
                color={COLORS.primary}
              />
              <Text style={[TYPOGRAPHY.caption, styles.quickChipText]}>
                {item.label}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={13}
                color={COLORS.textSecondary}
              />
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

interface AiConciergeTriggerProps {
  contextLabel: string;
  variant?: 'light' | 'glassDark' | 'compact';
  label?: string;
}

/**
 * Compact, non-blocking AI Concierge launcher pill for top bars and headers
 * across Map, Saved, Profile, Showroom, and Vehicle Detail pages.
 */
export const AiConciergeTrigger: React.FC<AiConciergeTriggerProps> = ({
  contextLabel,
  variant = 'light',
  label = 'Trợ lý AI',
}) => {
  const openAiConcierge = useAppStore((s) => s.openAiConcierge);

  return (
    <Pressable
      onPress={() => openAiConcierge({ contextLabel })}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={`Mở nhân viên AI hỗ trợ cho ${contextLabel}`}
      style={({ pressed }) => [
        styles.triggerBase,
        variant === 'light' && styles.triggerLight,
        variant === 'glassDark' && styles.triggerGlassDark,
        variant === 'compact' && styles.triggerCompact,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.triggerAvatarWrap}>
        <Image
          source={BRAND_ASSETS.aiConciergeAvatar}
          style={styles.triggerAvatar}
          resizeMode="contain"
        />
        <View style={styles.triggerOnlineDot} />
      </View>
      {variant !== 'compact' && (
        <Text
          numberOfLines={1}
          style={[
            TYPOGRAPHY.caption,
            variant === 'glassDark'
              ? styles.triggerLabelDark
              : styles.triggerLabelLight,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    padding: SPACING.md,
    gap: SPACING.sm + 4,
    ...SHADOWS.cardStyle,
  },
  topRow: {
    gap: SPACING.sm + 4,
  },
  topRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 4,
    flex: 1,
  },
  avatarStage: {
    width: SIZES.avatarLg,
    height: SIZES.avatarLg,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.warmCream,
    borderWidth: 1.5,
    borderColor: COLORS.creamSand,
    position: 'relative',
    flexShrink: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'visible',
  },
  avatarStageSpeaking: {
    borderColor: COLORS.teal,
    backgroundColor: COLORS.tealSoft,
  },
  avatarCutout: {
    width: SIZES.avatarLg,
    height: SIZES.avatarLg,
    borderRadius: RADIUS.card - 2,
  },
  onlineDot: {
    position: 'absolute',
    right: -3,
    top: -3,
    width: SIZES.dotMd - 2,
    height: SIZES.dotMd - 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  miniLogoBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: SIZES.dotLg + 2,
    height: SIZES.dotLg + 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.creamSand,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    ...SHADOWS.cardStyle,
  },
  miniLogoImg: {
    width: '100%',
    height: '100%',
  },
  copyCol: {
    flex: 1,
    gap: SPACING.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
    backgroundColor: COLORS.tealSoft,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  statusPillSpeaking: {
    borderWidth: SIZES.hairline,
    borderColor: COLORS.teal,
  },
  statusPulse: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.success,
  },
  statusPillText: {
    color: COLORS.tealDeep,
  },
  greetingTitle: {
    color: COLORS.textPrimary,
  },
  greetingSubtitle: {
    color: COLORS.textSecondary,
  },
  actionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  actionsColWide: {
    flexShrink: 0,
  },
  voiceBtn: {
    flex: 1,
    height: SIZES.chip + 4,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.tealSoft,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.teal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 4,
  },
  voiceBtnActive: {
    backgroundColor: COLORS.tealDeep,
    borderColor: COLORS.teal,
  },
  voiceBtnText: {
    color: COLORS.tealDeep,
    fontWeight: '700',
  },
  voiceBtnTextActive: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  chatCtaBtn: {
    flex: 1,
    height: SIZES.chip + 4,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
  },
  chatCtaText: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  chipsSection: {
    gap: SPACING.xs + 2,
    paddingTop: SPACING.xs,
    borderTopWidth: SIZES.hairline,
    borderTopColor: COLORS.borderAlt,
  },
  chipsCaption: {
    color: COLORS.textSecondary,
  },
  chipsScroll: {
    gap: SPACING.sm,
    paddingRight: SPACING.xs,
  },
  quickChip: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.warmCream,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 4,
  },
  quickChipPressed: {
    backgroundColor: COLORS.creamSand,
  },
  quickChipText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
  },

  // Compact Header Trigger
  triggerBase: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    borderRadius: RADIUS.pill,
    paddingLeft: 4,
    paddingRight: SPACING.sm + 3,
    borderWidth: SIZES.hairline,
  },
  triggerLight: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.creamSand,
    ...SHADOWS.cardStyle,
  },
  triggerGlassDark: {
    backgroundColor: COLORS.glassDarkBg,
    borderColor: COLORS.glassDarkBorder,
  },
  triggerCompact: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    paddingLeft: 0,
    paddingRight: 0,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.creamSand,
  },
  triggerAvatarWrap: {
    width: SIZES.logoMark,
    height: SIZES.logoMark,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.warmCream,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  triggerAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  triggerOnlineDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: SIZES.dotSm + 1,
    height: SIZES.dotSm + 1,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.success,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  triggerLabelLight: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  triggerLabelDark: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
});
