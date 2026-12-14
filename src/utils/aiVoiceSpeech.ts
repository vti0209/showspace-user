export interface SpeakOptions {
  text: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

let activeTimer: ReturnType<typeof setTimeout> | null = null;
let currentSpeakingId: string | null = null;

function clearFallbackTimer() {
  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
}

/**
 * Strips symbols/abbreviations so Vietnamese TTS reads prices, units, and labels naturally.
 */
export function sanitizeVietnameseSpeechText(raw: string): string {
  return raw
    .replace(/360°/g, '360 độ')
    .replace(/24\/7/g, '24 trên 7')
    .replace(/TP\.HCM/g, 'Thành phố Hồ Chí Minh')
    .replace(/TP\.\s*Hồ Chí Minh/g, 'Thành phố Hồ Chí Minh')
    .replace(/D×R×C/g, 'dài rộng cao')
    .replace(/(\d+)\s*₫/g, '$1 đồng')
    .replace(/·/g, ', ')
    .replace(/[›—–•]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickBestVietnameseVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const viVoices = voices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith('vi')
  );
  if (viVoices.length === 0) return null;

  // Prefer natural Vietnamese female voices (e.g., HoaiMy, Google Tiếng Việt, Linh)
  const preferredKeywords = ['hoaimy', 'female', 'linh', 'google', 'natural', 'viet'];
  for (const kw of preferredKeywords) {
    const match = viVoices.find((v) =>
      `${v.name} ${v.voiceURI}`.toLowerCase().includes(kw)
    );
    if (match) return match;
  }
  return viVoices[0];
}

export function isVoiceSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopAiVoiceSpeech(): void {
  clearFallbackTimer();
  currentSpeakingId = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {
      // Ignore browser synthesis cancel edge errors
    }
  }
}

/**
 * Speaks Vietnamese guidance aloud via Web Speech API (with automatic vi-VN voice selection)
 * and provides a graceful timed visual-speaking fallback when no OS speech engine is available
 * (e.g. headless browsers or native builds without expo-speech).
 */
export function speakVietnameseAiVoice(
  id: string,
  options: SpeakOptions
): void {
  stopAiVoiceSpeech();
  const cleanText = sanitizeVietnameseSpeechText(options.text);
  if (!cleanText) {
    options.onEnd?.();
    return;
  }

  currentSpeakingId = id;
  const startedAt = Date.now();
  const estimatedMs = Math.max(2800, Math.min(12000, cleanText.length * 64));

  const finishOnce = () => {
    clearFallbackTimer();
    if (currentSpeakingId === id) {
      currentSpeakingId = null;
      options.onEnd?.();
    }
  };

  if (isVoiceSpeechSupported()) {
    try {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'vi-VN';
      utterance.rate = options.rate ?? 1.03;
      utterance.pitch = options.pitch ?? 1.05;
      utterance.volume = 1;

      const voices = synth.getVoices();
      const chosen = pickBestVietnameseVoice(voices);
      if (chosen) {
        utterance.voice = chosen;
      }

      utterance.onstart = () => {
        if (currentSpeakingId === id) {
          options.onStart?.();
        }
      };
      utterance.onend = () => {
        if (currentSpeakingId === id) {
          finishOnce();
        }
      };
      utterance.onerror = () => {
        if (currentSpeakingId !== id) return;
        // If browser audio hardware / TTS engine is unavailable immediately (<450ms),
        // keep the animated speaking visual state running gracefully for estimatedMs.
        if (Date.now() - startedAt < 450) {
          return;
        }
        options.onError?.();
        finishOnce();
      };

      options.onStart?.();
      synth.speak(utterance);
      activeTimer = setTimeout(finishOnce, estimatedMs + 2500);
      return;
    } catch {
      // Fall through to timed speaking animation fallback
    }
  }

  // Graceful speaking simulation fallback when TTS voice backend isn't present
  options.onStart?.();
  activeTimer = setTimeout(finishOnce, estimatedMs);
}
