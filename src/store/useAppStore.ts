import { create } from 'zustand';
import {
  BookingDay,
  BookingTime,
  CategoryFilter,
  CityFilter,
  ConsultationBooking,
  DistanceFilter,
  MapFilter,
  UserProfile,
} from '../types/models';
import { getVehicleById } from '../data/vehicles';
import { getShowroomById } from '../data/showrooms';
import type { AiQuickActionId } from '../components/assistant/aiConciergeEngine';

interface PendingBookingRequest {
  vehicleId: string;
  showroomId: string;
}

interface ToastState {
  message: string;
  tone: 'info' | 'success' | 'warning';
}

interface AppState {
  // Xác thực
  user: UserProfile | null;
  authSheetOpen: boolean;
  pendingBooking: PendingBookingRequest | null;

  // Đặt lịch & thông báo thành công
  bookingSheetVehicleId: string | null;
  bookingSheetShowroomId: string | null;
  lastCompletedBooking: ConsultationBooking | null;
  bookings: ConsultationBooking[];

  // Bộ lọc Trang chủ / Bản đồ toàn quốc
  searchQuery: string;
  selectedCategory: CategoryFilter;
  selectedCity: CityFilter;
  selectedDistrict: string;
  selectedDistance: DistanceFilter;
  mapFilter: MapFilter;
  focusedShowroomId: string | null;

  // Màu sơn đã chọn theo từng xe trong chế độ 3D
  selectedPaintByVehicle: Record<string, string>;

  // Cá nhân hóa người mua
  savedVehicleIds: string[];
  compareVehicleIds: string[];
  recentVehicleIds: string[];
  guestBannerDismissed: boolean;

  // Toast phản hồi
  toast: ToastState | null;

  // Nhân viên AI chào đón & trợ lý Showroom
  aiConciergeOpen: boolean;
  aiInitialPromptId: AiQuickActionId | null;
  aiContextLabel: string | null;
  aiVoiceEnabled: boolean;
  aiSpeakingId: string | null;

  // Hành động
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (cat: CategoryFilter) => void;
  setSelectedCity: (city: CityFilter) => void;
  setSelectedDistrict: (district: string) => void;
  setSelectedDistance: (dist: DistanceFilter) => void;
  setMapFilter: (filter: MapFilter) => void;
  setFocusedShowroomId: (id: string | null) => void;
  setVehiclePaint: (vehicleId: string, paintOptionId: string) => void;

  toggleSaveVehicle: (vehicleId: string) => void;
  toggleCompareVehicle: (vehicleId: string) => void;
  clearCompare: () => void;
  recordVehicleView: (vehicleId: string) => void;
  dismissGuestBanner: () => void;

  openAuthSheet: (pending?: PendingBookingRequest) => void;
  closeAuthSheet: () => void;
  signInMock: (name: string, emailOrPhone: string) => void;
  signOut: () => void;

  requestBooking: (vehicleId: string, showroomIdOverride?: string) => void;
  closeBookingSheet: () => void;
  confirmBooking: (day: BookingDay, time: BookingTime) => void;
  dismissBookingSuccess: () => void;

  showToast: (message: string, tone?: ToastState['tone']) => void;
  hideToast: () => void;

  openAiConcierge: (options?: {
    promptId?: AiQuickActionId;
    contextLabel?: string;
  }) => void;
  closeAiConcierge: () => void;
  toggleAiVoiceEnabled: () => void;
  setAiSpeakingId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  authSheetOpen: false,
  pendingBooking: null,

  bookingSheetVehicleId: null,
  bookingSheetShowroomId: null,
  lastCompletedBooking: null,
  bookings: [],

  searchQuery: '',
  selectedCategory: 'Tất cả',
  selectedCity: 'Toàn quốc',
  selectedDistrict: 'Tất cả quận/huyện',
  selectedDistance: 'Mọi khoảng cách',
  mapFilter: 'Tất cả',
  focusedShowroomId: null,

  selectedPaintByVehicle: {},

  savedVehicleIds: ['volvo-xc40', 'vf-5-plus'],
  compareVehicleIds: [],
  recentVehicleIds: [],
  guestBannerDismissed: false,

  toast: null,

  aiConciergeOpen: false,
  aiInitialPromptId: null,
  aiContextLabel: null,
  aiVoiceEnabled: true,
  aiSpeakingId: null,

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSelectedCity: (selectedCity) =>
    set({ selectedCity, selectedDistrict: 'Tất cả quận/huyện' }),
  setSelectedDistrict: (selectedDistrict) => set({ selectedDistrict }),
  setSelectedDistance: (selectedDistance) => set({ selectedDistance }),
  setMapFilter: (mapFilter) => set({ mapFilter }),
  setFocusedShowroomId: (focusedShowroomId) => set({ focusedShowroomId }),

  setVehiclePaint: (vehicleId, paintOptionId) =>
    set((state) => ({
      selectedPaintByVehicle: {
        ...state.selectedPaintByVehicle,
        [vehicleId]: paintOptionId,
      },
    })),

  toggleSaveVehicle: (vehicleId) => {
    const { savedVehicleIds, compareVehicleIds } = get();
    const isSaved = savedVehicleIds.includes(vehicleId);
    const nextSaved = isSaved
      ? savedVehicleIds.filter((id) => id !== vehicleId)
      : [vehicleId, ...savedVehicleIds];
    const nextCompare = isSaved
      ? compareVehicleIds.filter((id) => id !== vehicleId)
      : compareVehicleIds;
    set({
      savedVehicleIds: nextSaved,
      compareVehicleIds: nextCompare,
      toast: {
        message: isSaved ? 'Đã xóa khỏi danh sách đã lưu' : 'Đã lưu vào danh sách của bạn',
        tone: 'info',
      },
    });
  },

  toggleCompareVehicle: (vehicleId) => {
    const { compareVehicleIds } = get();
    if (compareVehicleIds.includes(vehicleId)) {
      set({ compareVehicleIds: compareVehicleIds.filter((id) => id !== vehicleId) });
      return;
    }
    if (compareVehicleIds.length >= 2) {
      set({ compareVehicleIds: [compareVehicleIds[1], vehicleId] });
      return;
    }
    set({ compareVehicleIds: [...compareVehicleIds, vehicleId] });
  },

  clearCompare: () => set({ compareVehicleIds: [] }),

  recordVehicleView: (vehicleId) => {
    const { recentVehicleIds } = get();
    const next = [vehicleId, ...recentVehicleIds.filter((id) => id !== vehicleId)].slice(
      0,
      4
    );
    set({ recentVehicleIds: next });
  },

  dismissGuestBanner: () => set({ guestBannerDismissed: true }),

  openAuthSheet: (pending) =>
    set({
      authSheetOpen: true,
      pendingBooking: pending ?? null,
    }),

  closeAuthSheet: () =>
    set({
      authSheetOpen: false,
      pendingBooking: null,
    }),

  signInMock: (name, emailOrPhone) => {
    const trimmedName = name.trim() || 'Văn Tiết';
    const trimmedContact = emailOrPhone.trim() || 'vantiet@hosapitech.vn';
    const pending = get().pendingBooking;

    set({
      user: {
        id: 'user-demo-1',
        name: trimmedName,
        emailOrPhone: trimmedContact,
        roleLabel: 'Thành viên',
      },
      authSheetOpen: false,
      pendingBooking: null,
      bookingSheetVehicleId: pending ? pending.vehicleId : get().bookingSheetVehicleId,
      bookingSheetShowroomId: pending
        ? pending.showroomId
        : get().bookingSheetShowroomId,
      toast: {
        message: pending
          ? `Xin chào ${trimmedName} — tiếp tục đặt lịch tư vấn`
          : `Đã đăng nhập với tên ${trimmedName}`,
        tone: 'success',
      },
    });
  },

  signOut: () =>
    set({
      user: null,
      bookingSheetVehicleId: null,
      bookingSheetShowroomId: null,
      pendingBooking: null,
      toast: {
        message: 'Đã đăng xuất — tiếp tục khám phá ở chế độ Khách',
        tone: 'info',
      },
    }),

  requestBooking: (vehicleId, showroomIdOverride) => {
    const vehicle = getVehicleById(vehicleId);
    if (!vehicle) return;
    const resolvedShowroomId = showroomIdOverride ?? vehicle.showroomId;

    const { user } = get();
    if (!user) {
      set({
        authSheetOpen: true,
        pendingBooking: {
          vehicleId: vehicle.id,
          showroomId: resolvedShowroomId,
        },
      });
      return;
    }

    set({
      bookingSheetVehicleId: vehicle.id,
      bookingSheetShowroomId: resolvedShowroomId,
    });
  },

  closeBookingSheet: () =>
    set({ bookingSheetVehicleId: null, bookingSheetShowroomId: null }),

  confirmBooking: (day, time) => {
    const { bookingSheetVehicleId, bookingSheetShowroomId, bookings } = get();
    if (!bookingSheetVehicleId) return;

    const vehicle = getVehicleById(bookingSheetVehicleId);
    if (!vehicle) return;
    const showroom = getShowroomById(bookingSheetShowroomId ?? vehicle.showroomId);

    const newBooking: ConsultationBooking = {
      id: `bk-${Date.now()}`,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      showroomId: showroom?.id ?? vehicle.showroomId,
      showroomName: showroom
        ? `${showroom.name} (${showroom.city})`
        : 'Showroom ShowSpace',
      day,
      time,
      status: 'Đã xác nhận',
      createdAtIso: new Date().toISOString(),
    };

    set({
      bookings: [newBooking, ...bookings],
      bookingSheetVehicleId: null,
      bookingSheetShowroomId: null,
      lastCompletedBooking: newBooking,
    });
  },

  dismissBookingSuccess: () => set({ lastCompletedBooking: null }),

  showToast: (message, tone = 'info') => set({ toast: { message, tone } }),
  hideToast: () => set({ toast: null }),

  openAiConcierge: (options) =>
    set({
      aiConciergeOpen: true,
      aiInitialPromptId: options?.promptId ?? null,
      aiContextLabel: options?.contextLabel ?? null,
    }),

  closeAiConcierge: () =>
    set({
      aiConciergeOpen: false,
      aiInitialPromptId: null,
      aiSpeakingId: null,
    }),

  toggleAiVoiceEnabled: () =>
    set((state) => ({ aiVoiceEnabled: !state.aiVoiceEnabled })),

  setAiSpeakingId: (aiSpeakingId) => set({ aiSpeakingId }),
}));
