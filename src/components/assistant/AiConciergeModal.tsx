import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_ASSETS } from '../../data/brandAssets';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { getShowroomById } from '../../data/showrooms';
import { getVehicleById } from '../../data/vehicles';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import {
  speakVietnameseAiVoice,
  stopAiVoiceSpeech,
} from '../../utils/aiVoiceSpeech';
import { formatDistanceKm, formatVnd } from '../../utils/format';
import {
  AI_CONCIERGE_PROFILE,
  AI_QUICK_PROMPTS,
  AiConciergeMessage,
  AiFilterAction,
  AiQuickActionId,
  createInitialWelcomeMessage,
  generateAiConciergeReply,
  generateReplyForQuickPrompt,
} from './aiConciergeEngine';
import { AiVoiceWave } from './AiVoiceWave';

/**
 * Global Talking AI Concierge Drawer / Dialog for ShowSpace 3D.
 * Speaks Vietnamese guidance aloud automatically (toggleable) with animated voice waves
 * and per-message replay/stop buttons. Zero nested <button> tags on Web or Mobile.
 */
export const AiConciergeModal: React.FC = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const open = useAppStore((s) => s.aiConciergeOpen);
  const initialPromptId = useAppStore((s) => s.aiInitialPromptId);
  const contextLabel = useAppStore((s) => s.aiContextLabel);
  const selectedCity = useAppStore((s) => s.selectedCity);
  const aiVoiceEnabled = useAppStore((s) => s.aiVoiceEnabled);
  const aiSpeakingId = useAppStore((s) => s.aiSpeakingId);

  const closeAiConcierge = useAppStore((s) => s.closeAiConcierge);
  const toggleAiVoiceEnabled = useAppStore((s) => s.toggleAiVoiceEnabled);
  const setAiSpeakingId = useAppStore((s) => s.setAiSpeakingId);
  const setSelectedCategory = useAppStore((s) => s.setSelectedCategory);
  const setSelectedCity = useAppStore((s) => s.setSelectedCity);
  const setSelectedDistance = useAppStore((s) => s.setSelectedDistance);
  const setFocusedShowroomId = useAppStore((s) => s.setFocusedShowroomId);
  const showToast = useAppStore((s) => s.showToast);

  const [messages, setMessages] = useState<AiConciergeMessage[]>(() => [
    createInitialWelcomeMessage(),
  ]);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const speakMessage = useCallback(
    (msg: AiConciergeMessage) => {
      const highlightSpeech = msg.highlights?.slice(0, 2).join('. ') ?? '';
      const fullSpeech = highlightSpeech
        ? `${msg.text} ${highlightSpeech}`
        : msg.text;
      speakVietnameseAiVoice(msg.id, {
        text: fullSpeech,
        onStart: () => setAiSpeakingId(msg.id),
        onEnd: () => {
          if (useAppStore.getState().aiSpeakingId === msg.id) {
            setAiSpeakingId(null);
          }
        },
        onError: () => {
          if (useAppStore.getState().aiSpeakingId === msg.id) {
            setAiSpeakingId(null);
          }
        },
      });
    },
    [setAiSpeakingId]
  );

  const handleClose = useCallback(() => {
    stopAiVoiceSpeech();
    closeAiConcierge();
  }, [closeAiConcierge]);

  useEffect(() => {
    if (!open) {
      stopAiVoiceSpeech();
      return;
    }

    const baseIntro = createInitialWelcomeMessage(contextLabel);
    if (initialPromptId) {
      const prompt = AI_QUICK_PROMPTS.find((p) => p.id === initialPromptId);
      const userMsg: AiConciergeMessage = {
        id: `user-${initialPromptId}-${Date.now()}`,
        sender: 'user',
        text: prompt?.userMessage ?? 'Hỗ trợ mình chọn xe nhé!',
      };
      const aiMsg = generateReplyForQuickPrompt(initialPromptId, selectedCity);
      setMessages([baseIntro, userMsg, aiMsg]);
      if (useAppStore.getState().aiVoiceEnabled) {
        speakMessage(aiMsg);
      }
    } else {
      setMessages([baseIntro]);
      if (useAppStore.getState().aiVoiceEnabled) {
        speakMessage(baseIntro);
      }
    }
    setDraft('');
  }, [contextLabel, initialPromptId, open, selectedCity, speakMessage]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [messages, open]);

  const handleToggleVoiceMaster = () => {
    if (aiVoiceEnabled) {
      stopAiVoiceSpeech();
      setAiSpeakingId(null);
    }
    toggleAiVoiceEnabled();
  };

  const handleToggleSpeakMessage = (msg: AiConciergeMessage) => {
    if (aiSpeakingId === msg.id) {
      stopAiVoiceSpeech();
      setAiSpeakingId(null);
      return;
    }
    speakMessage(msg);
  };

  const handleQuickPrompt = (promptId: AiQuickActionId) => {
    const prompt = AI_QUICK_PROMPTS.find((p) => p.id === promptId);
    if (!prompt) return;
    const userMsg: AiConciergeMessage = {
      id: `user-${promptId}-${Date.now()}`,
      sender: 'user',
      text: prompt.userMessage,
    };
    const reply = generateReplyForQuickPrompt(promptId, selectedCity);
    setMessages((prev) => [...prev, userMsg, reply]);
    if (aiVoiceEnabled) {
      speakMessage(reply);
    }
  };

  const handleSendDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const userMsg: AiConciergeMessage = {
      id: `user-text-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = generateAiConciergeReply(trimmed, selectedCity);
    setMessages((prev) => [...prev, userMsg, reply]);
    setDraft('');
    if (aiVoiceEnabled) {
      speakMessage(reply);
    }
  };

  const handleNavigateVehicle = (vehicleId: string) => {
    handleClose();
    router.push(`/vehicle/${vehicleId}`);
  };

  const handleNavigateShowroom = (showroomId: string) => {
    handleClose();
    router.push(`/showroom/${showroomId}`);
  };

  const handleOpenShowroomOnMap = (showroomId: string) => {
    setFocusedShowroomId(showroomId);
    handleClose();
    router.push('/(tabs)/map');
  };

  const handleApplyFilterAction = (action: AiFilterAction) => {
    if (action.category) setSelectedCategory(action.category);
    if (action.city) setSelectedCity(action.city);
    if (action.distance) setSelectedDistance(action.distance);
    handleClose();
    if (action.openMap) {
      router.push('/(tabs)/map');
    } else {
      router.push('/(tabs)');
    }
    showToast(`Trợ lý AI đã áp dụng: ${action.label}`, 'success');
  };

  if (!open) return null;

  const isAnySpeaking = Boolean(aiSpeakingId);

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={[styles.overlay, isWide && styles.overlayWide]}>
        {/* Sibling backdrop — never wraps inner buttons */}
        <Pressable
          accessible={false}
          onPress={handleClose}
          style={styles.backdrop}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.sheetWrap, isWide && styles.sheetWrapWide]}
        >
          <View
            style={[
              styles.sheet,
              isWide ? styles.sheetDesktop : styles.sheetMobile,
              { paddingBottom: Math.max(insets.bottom, SPACING.sm + 4) },
            ]}
          >
            {!isWide && <View style={styles.grabber} />}

            {/* Header with Cutout Avatar, Voice Status & Auto-Speak Toggle */}
            <View style={styles.header}>
              <View style={styles.headerIdentity}>
                <View
                  style={[
                    styles.headerAvatarWrap,
                    isAnySpeaking && styles.headerAvatarSpeaking,
                  ]}
                >
                  <Image
                    source={BRAND_ASSETS.aiConciergeAvatar}
                    style={styles.headerAvatar}
                    resizeMode="contain"
                  />
                  <View style={styles.headerOnlineDot} />
                </View>

                <View style={styles.headerTextCol}>
                  <View style={styles.headerTitleRow}>
                    <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
                      {AI_CONCIERGE_PROFILE.name} · Trợ lý AI
                    </Text>
                    <View style={styles.brandChip}>
                      <Image
                        source={BRAND_ASSETS.appLogo}
                        style={styles.brandChipLogo}
                        resizeMode="contain"
                      />
                    </View>
                  </View>
                  {isAnySpeaking ? (
                    <View style={styles.speakingStatusRow}>
                      <AiVoiceWave active tone="teal" />
                      <Text
                        numberOfLines={1}
                        style={[TYPOGRAPHY.caption, styles.headerSub]}
                      >
                        Minh Anh đang tư vấn bằng giọng nói...
                      </Text>
                    </View>
                  ) : (
                    <Text
                      numberOfLines={1}
                      style={[TYPOGRAPHY.caption, styles.headerSub]}
                    >
                      {AI_CONCIERGE_PROFILE.statusLabel} · 14 Showroom 3D toàn quốc
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  onPress={handleToggleVoiceMaster}
                  accessibilityRole="button"
                  accessibilityLabel={
                    aiVoiceEnabled
                      ? 'Tắt giọng nói tự động của trợ lý AI'
                      : 'Bật giọng nói tự động của trợ lý AI'
                  }
                  style={[
                    styles.voiceToggleBtn,
                    aiVoiceEnabled && styles.voiceToggleBtnActive,
                  ]}
                >
                  <Ionicons
                    name={aiVoiceEnabled ? 'volume-high' : 'volume-mute-outline'}
                    size={16}
                    color={
                      aiVoiceEnabled ? COLORS.tealDeep : COLORS.textSecondary
                    }
                  />
                </Pressable>

                <Pressable
                  onPress={handleClose}
                  accessibilityRole="button"
                  accessibilityLabel="Đóng khung trò chuyện trợ lý AI"
                  style={styles.closeBtn}
                >
                  <Ionicons name="close" size={20} color={COLORS.textPrimary} />
                </Pressable>
              </View>
            </View>

            {/* Messages Feed */}
            <ScrollView
              ref={scrollRef}
              style={styles.messagesScroll}
              contentContainerStyle={styles.messagesContent}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isSpeakingThis = aiSpeakingId === msg.id;
                const vehicles = (msg.vehicleIds ?? [])
                  .map((id) => getVehicleById(id))
                  .filter((v): v is NonNullable<typeof v> => Boolean(v));
                const showrooms = (msg.showroomIds ?? [])
                  .map((id) => getShowroomById(id))
                  .filter((s): s is NonNullable<typeof s> => Boolean(s));

                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.msgRow,
                      isUser ? styles.msgRowUser : styles.msgRowAi,
                    ]}
                  >
                    {!isUser && (
                      <View style={styles.bubbleAvatarWrap}>
                        <Image
                          source={BRAND_ASSETS.aiConciergeAvatar}
                          style={styles.bubbleAvatar}
                          resizeMode="contain"
                        />
                      </View>
                    )}

                    <View
                      style={[
                        styles.bubble,
                        isUser ? styles.bubbleUser : styles.bubbleAi,
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.bodyText,
                          isUser ? styles.bubbleTextUser : styles.bubbleTextAi,
                        ]}
                      >
                        {msg.text}
                      </Text>

                      {msg.highlights && msg.highlights.length > 0 && (
                        <View style={styles.highlightsList}>
                          {msg.highlights.map((line) => (
                            <View key={line} style={styles.highlightRow}>
                              <Ionicons
                                name="checkmark-circle"
                                size={15}
                                color={COLORS.tealDeep}
                              />
                              <Text
                                style={[TYPOGRAPHY.caption, styles.highlightText]}
                              >
                                {line}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}

                      {/* Recommended Vehicle Mini-Cards (transparent cutouts on clean studio tint) */}
                      {vehicles.length > 0 && (
                        <View style={styles.cardsStack}>
                          {vehicles.map((veh) => (
                            <View key={veh.id} style={styles.miniCard}>
                              <Image
                                source={PHOTO_ASSETS[veh.photoKey]}
                                style={styles.miniCardThumb}
                                resizeMode="contain"
                              />
                              <View style={styles.miniCardInfo}>
                                <Text
                                  numberOfLines={1}
                                  style={[TYPOGRAPHY.caption, styles.miniCardTitle]}
                                >
                                  {veh.name}
                                </Text>
                                <Text
                                  numberOfLines={1}
                                  style={[TYPOGRAPHY.caption, styles.miniCardPrice]}
                                >
                                  {formatVnd(veh.priceVnd)}
                                </Text>
                              </View>
                              <Pressable
                                onPress={() => handleNavigateVehicle(veh.id)}
                                accessibilityRole="button"
                                accessibilityLabel={`Mở xem 360 độ ${veh.name}`}
                                style={styles.miniCardActionBtn}
                              >
                                <Text
                                  style={[
                                    TYPOGRAPHY.microTag,
                                    styles.miniCardActionText,
                                  ]}
                                >
                                  Xem 360° ›
                                </Text>
                              </Pressable>
                            </View>
                          ))}
                        </View>
                      )}

                      {/* Recommended Showroom Mini-Cards */}
                      {showrooms.length > 0 && (
                        <View style={styles.cardsStack}>
                          {showrooms.map((sr) => (
                            <View key={sr.id} style={styles.miniShowroomCard}>
                              <View style={styles.miniCardInfo}>
                                <Text
                                  numberOfLines={1}
                                  style={[TYPOGRAPHY.caption, styles.miniCardTitle]}
                                >
                                  {sr.name}
                                </Text>
                                <Text numberOfLines={1} style={TYPOGRAPHY.caption}>
                                  {sr.district}, {sr.city} ·{' '}
                                  {formatDistanceKm(sr.distanceKm)}
                                </Text>
                              </View>
                              <View style={styles.miniSrActions}>
                                <Pressable
                                  onPress={() => handleNavigateShowroom(sr.id)}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Vào Sảnh 3D ${sr.name}`}
                                  style={styles.miniCardActionBtn}
                                >
                                  <Text
                                    style={[
                                      TYPOGRAPHY.microTag,
                                      styles.miniCardActionText,
                                    ]}
                                  >
                                    Vào Sảnh 3D
                                  </Text>
                                </Pressable>
                                <Pressable
                                  onPress={() => handleOpenShowroomOnMap(sr.id)}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Xem ${sr.name} trên bản đồ`}
                                  style={styles.miniMapIconBtn}
                                >
                                  <Ionicons
                                    name="map-outline"
                                    size={15}
                                    color={COLORS.primary}
                                  />
                                </Pressable>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}

                      {/* Assistant Footer Row: Voice Replay/Stop + Optional Filter CTA */}
                      {!isUser && (
                        <View style={styles.bubbleFooterRow}>
                          <Pressable
                            onPress={() => handleToggleSpeakMessage(msg)}
                            accessibilityRole="button"
                            accessibilityLabel={
                              isSpeakingThis
                                ? 'Dừng giọng nói tin nhắn này'
                                : 'Nghe Minh Anh đọc lời tư vấn này'
                            }
                            style={[
                              styles.speakPill,
                              isSpeakingThis && styles.speakPillActive,
                            ]}
                          >
                            {isSpeakingThis ? (
                              <AiVoiceWave active tone="light" />
                            ) : (
                              <Ionicons
                                name="volume-medium-outline"
                                size={14}
                                color={COLORS.tealDeep}
                              />
                            )}
                            <Text
                              style={[
                                TYPOGRAPHY.caption,
                                isSpeakingThis
                                  ? styles.speakPillTextActive
                                  : styles.speakPillText,
                              ]}
                            >
                              {isSpeakingThis ? 'Dừng đọc' : 'Nghe tư vấn'}
                            </Text>
                          </Pressable>

                          {msg.filterAction && (
                            <Pressable
                              onPress={() =>
                                handleApplyFilterAction(msg.filterAction!)
                              }
                              accessibilityRole="button"
                              accessibilityLabel={msg.filterAction.label}
                              style={styles.filterActionBtn}
                            >
                              <Ionicons
                                name="funnel-outline"
                                size={14}
                                color={COLORS.primary}
                              />
                              <Text
                                style={[
                                  TYPOGRAPHY.caption,
                                  styles.filterActionText,
                                ]}
                              >
                                {msg.filterAction.label}
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            {/* Quick Prompt Chips Strip */}
            <View style={styles.quickStripWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickStripScroll}
              >
                {AI_QUICK_PROMPTS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => handleQuickPrompt(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Chọn câu hỏi nhanh: ${item.label}`}
                    style={styles.stripChip}
                  >
                    <Ionicons
                      name={item.iconName}
                      size={13}
                      color={COLORS.primary}
                    />
                    <Text style={[TYPOGRAPHY.caption, styles.stripChipText]}>
                      {item.shortLabel}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Chat Input Bar */}
            <View style={styles.inputRow}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={handleSendDraft}
                returnKeyType="send"
                placeholder="Hỏi về xe, tầm giá, Hà Nội / TP.HCM / Đà Nẵng..."
                placeholderTextColor={COLORS.textSecondary}
                accessibilityLabel="Nhập câu hỏi cho nhân viên AI ShowSpace 3D"
                style={[TYPOGRAPHY.bodyText, styles.textInput]}
              />
              <Pressable
                onPress={handleSendDraft}
                disabled={!draft.trim()}
                accessibilityRole="button"
                accessibilityLabel="Gửi câu hỏi cho trợ lý AI"
                style={[
                  styles.sendBtn,
                  !draft.trim() && styles.sendBtnDisabled,
                ]}
              >
                <Ionicons
                  name="send"
                  size={17}
                  color={draft.trim() ? COLORS.onPrimary : COLORS.disabledText}
                />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayWide: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.backdropScrim,
  },
  sheetWrap: {
    width: '100%',
    maxHeight: '86%',
  },
  sheetWrapWide: {
    maxWidth: 560,
    maxHeight: '84%',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    ...SHADOWS.bottomSheetStyle,
  },
  sheetMobile: {
    borderTopLeftRadius: RADIUS.bottomSheet,
    borderTopRightRadius: RADIUS.bottomSheet,
    height: '100%',
  },
  sheetDesktop: {
    borderRadius: RADIUS.viewport3D,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    height: 640,
    maxHeight: '100%',
  },
  grabber: {
    alignSelf: 'center',
    width: SIZES.grabberWidth,
    height: SIZES.grabberHeight,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.border,
    marginTop: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    borderBottomWidth: SIZES.hairline,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  headerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    flex: 1,
  },
  headerAvatarWrap: {
    width: SIZES.iconButton + 2,
    height: SIZES.iconButton + 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.warmCream,
    borderWidth: 1.5,
    borderColor: COLORS.creamSand,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  headerAvatarSpeaking: {
    borderColor: COLORS.teal,
    backgroundColor: COLORS.tealSoft,
  },
  headerAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  headerOnlineDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: SIZES.dotSm + 3,
    height: SIZES.dotSm + 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  speakingStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  brandChip: {
    width: SIZES.dotLg,
    height: SIZES.dotLg,
    borderRadius: RADIUS.small,
    backgroundColor: COLORS.warmCream,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  brandChipLogo: {
    width: '100%',
    height: '100%',
  },
  headerSub: {
    color: COLORS.tealDeep,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  voiceToggleBtn: {
    width: SIZES.iconButton - 4,
    height: SIZES.iconButton - 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceToggleBtnActive: {
    backgroundColor: COLORS.tealSoft,
    borderColor: COLORS.teal,
  },
  closeBtn: {
    width: SIZES.iconButton - 4,
    height: SIZES.iconButton - 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesScroll: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messagesContent: {
    padding: SPACING.md,
    gap: SPACING.sm + 4,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  msgRowAi: {
    justifyContent: 'flex-start',
  },
  msgRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleAvatarWrap: {
    width: SIZES.logoMark + 2,
    height: SIZES.logoMark + 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.warmCream,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    flexShrink: 0,
    overflow: 'hidden',
  },
  bubbleAvatar: {
    width: '100%',
    height: '100%',
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 4,
    gap: SPACING.sm,
  },
  bubbleAi: {
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
  },
  bubbleTextAi: {
    color: COLORS.textBody,
  },
  bubbleTextUser: {
    color: COLORS.onPrimary,
  },
  highlightsList: {
    gap: SPACING.xs + 2,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs + 2,
  },
  highlightText: {
    flex: 1,
    color: COLORS.textBody,
  },
  cardsStack: {
    gap: SPACING.xs + 2,
  },
  miniCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.button,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.borderAlt,
    padding: SPACING.xs + 3,
  },
  miniShowroomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.button,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.borderAlt,
    padding: SPACING.sm,
  },
  miniCardThumb: {
    width: SIZES.thumbSm,
    height: SIZES.chip + 2,
    borderRadius: RADIUS.small,
    backgroundColor: COLORS.viewerStudioBg,
  },
  miniCardInfo: {
    flex: 1,
    gap: 1,
  },
  miniCardTitle: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  miniCardPrice: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  miniSrActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  miniCardActionBtn: {
    height: SIZES.chip - 4,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniCardActionText: {
    color: COLORS.onPrimary,
    textTransform: 'none',
  },
  miniMapIconBtn: {
    width: SIZES.chip - 4,
    height: SIZES.chip - 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.warmCream,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingTop: 2,
  },
  speakPill: {
    height: SIZES.chip - 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
    backgroundColor: COLORS.tealSoft,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.teal,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
  },
  speakPillActive: {
    backgroundColor: COLORS.tealDeep,
    borderColor: COLORS.teal,
  },
  speakPillText: {
    color: COLORS.tealDeep,
    fontWeight: '700',
  },
  speakPillTextActive: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  filterActionBtn: {
    height: SIZES.chip - 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.warmCream,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 4,
  },
  filterActionText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  quickStripWrap: {
    backgroundColor: COLORS.surface,
    borderTopWidth: SIZES.hairline,
    borderTopColor: COLORS.borderAlt,
    paddingVertical: SPACING.sm,
  },
  quickStripScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs + 2,
  },
  stripChip: {
    height: SIZES.chip - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
    backgroundColor: COLORS.background,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 3,
  },
  stripChipText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    backgroundColor: COLORS.surface,
  },
  textInput: {
    flex: 1,
    height: SIZES.input - 4,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.input,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm + 4,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.disabledBg,
  },
});
