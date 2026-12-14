import { SHOWROOMS } from '../../data/showrooms';
import { VEHICLES } from '../../data/vehicles';
import {
  CategoryFilter,
  CityFilter,
  DistanceFilter,
  Showroom,
  Vehicle,
} from '../../types/models';
import { formatVnd } from '../../utils/format';

export type AiQuickActionId =
  | 'budget'
  | 'nearest-showroom'
  | 'guide-3d'
  | 'ev-vs-gas';

export interface AiQuickPrompt {
  id: AiQuickActionId;
  label: string;
  shortLabel: string;
  iconName:
    | 'pricetag-outline'
    | 'location-outline'
    | 'cube-outline'
    | 'flash-outline';
  userMessage: string;
}

export interface AiFilterAction {
  label: string;
  category?: CategoryFilter;
  city?: CityFilter;
  distance?: DistanceFilter;
  openMap?: boolean;
}

export interface AiConciergeMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  highlights?: string[];
  vehicleIds?: string[];
  showroomIds?: string[];
  filterAction?: AiFilterAction;
}

export const AI_CONCIERGE_PROFILE = {
  name: 'Minh Anh',
  role: 'Nhân viên AI chào đón · ShowSpace 3D',
  statusLabel: 'Trực tuyến 24/7',
  greetingTitle: 'Xin chào! Mình là Minh Anh — Trợ lý AI ShowSpace 3D',
  greetingSubtitle:
    'Mình hỗ trợ bạn chọn ô tô, xe máy, xe điện theo nhu cầu, tìm nhanh 14 showroom toàn quốc và hướng dẫn đi dạo Showroom 3D / xoay xe 360°.',
} as const;

export const AI_QUICK_PROMPTS: ReadonlyArray<AiQuickPrompt> = [
  {
    id: 'budget',
    label: 'Gợi ý xe theo tầm giá',
    shortLabel: 'Gợi ý theo tầm giá',
    iconName: 'pricetag-outline',
    userMessage: 'Gợi ý xe theo tầm giá phù hợp cho mình nhé?',
  },
  {
    id: 'nearest-showroom',
    label: 'Showroom gần tôi nhất',
    shortLabel: 'Showroom gần nhất',
    iconName: 'location-outline',
    userMessage: 'Tìm giúp mình showroom gần nhất trong hệ thống toàn quốc.',
  },
  {
    id: 'guide-3d',
    label: 'Cách vào Showroom 3D',
    shortLabel: 'Cách vào Showroom 3D',
    iconName: 'cube-outline',
    userMessage: 'Hướng dẫn mình cách vào Showroom 3D và xoay xe 360°.',
  },
  {
    id: 'ev-vs-gas',
    label: 'Chọn xe điện hay xe xăng?',
    shortLabel: 'Xe điện hay xe xăng?',
    iconName: 'flash-outline',
    userMessage: 'So sánh nhanh xe điện và xe xăng hiện có trên ShowSpace 3D.',
  },
];

export function createInitialWelcomeMessage(
  contextLabel?: string | null
): AiConciergeMessage {
  const contextLine = contextLabel
    ? `Bạn đang xem mục "${contextLabel}". `
    : '';
  return {
    id: 'welcome-intro',
    sender: 'assistant',
    text: `${contextLine}Chào mừng bạn đến với ShowSpace 3D! Mình là ${AI_CONCIERGE_PROFILE.name}, trợ lý tư vấn xe trực tuyến 24/7. Bạn muốn mình gợi ý xe theo tầm giá, tìm showroom trong hệ thống ${SHOWROOMS.length} đại lý toàn quốc, hay hướng dẫn trải nghiệm Showroom 3D?`,
    highlights: [
      `6 mẫu xe nổi bật: Ô tô, Xe máy & Xe điện từ ${formatVnd(29_700_000)}`,
      `${SHOWROOMS.length} Showroom 3D tại Hà Nội, TP.HCM, Đà Nẵng, Hải Phòng & Cần Thơ`,
      'Xem xoay 360°, phóng to chi tiết, đổi màu sơn & đặt lịch tư vấn 1 chạm',
    ],
  };
}

function getNearestShowrooms(limit = 3, city?: CityFilter): Showroom[] {
  const list =
    city && city !== 'Toàn quốc'
      ? SHOWROOMS.filter((s) => s.city === city)
      : SHOWROOMS;
  return [...list]
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

function getBudgetReply(): Omit<AiConciergeMessage, 'id' | 'sender'> {
  const ordered = [...VEHICLES].sort((a, b) => a.priceVnd - b.priceVnd);
  return {
    text: 'Dưới đây là các phân khúc tầm giá nổi bật đang trưng bày sẵn trên ShowSpace 3D để bạn chọn nhanh:',
    highlights: [
      'Dưới 40 triệu (đi phố tiết kiệm): VinFast Feliz S (29,7 triệu) & Honda Vision 110 (36,99 triệu)',
      'Khoảng 100 triệu (tay ga cao cấp): Honda SH 160i ABS (102,5 triệu)',
      '450 – 800 triệu (ô tô điện gia đình): VinFast VF 5 Plus (468 triệu) & VF 6 Plus (765 triệu)',
      'Hạng sang Bắc Âu (~1,79 tỷ): Volvo XC40 Ultimate AWD',
    ],
    vehicleIds: [
      ordered[0].id,
      'honda-vision',
      'vf-5-plus',
      'volvo-xc40',
    ],
    filterAction: {
      label: 'Xem toàn bộ 6 mẫu xe trên Trang chủ',
      category: 'Tất cả',
      city: 'Toàn quốc',
    },
  };
}

function getNearestShowroomReply(
  city?: CityFilter
): Omit<AiConciergeMessage, 'id' | 'sender'> {
  const nearest = getNearestShowrooms(3, city);
  const scopeText =
    city && city !== 'Toàn quốc'
      ? `khu vực ${city}`
      : `toàn quốc (${SHOWROOMS.length} showroom tại 5 thành phố lớn)`;
  return {
    text: `Mình đã lọc ra ${nearest.length} Showroom 3D gần và nổi bật nhất tại ${scopeText}. Bạn có thể bấm "Vào Sảnh 3D" để đi dạo ngay bên trong đại lý:`,
    showroomIds: nearest.map((s) => s.id),
    filterAction: {
      label: 'Lọc showroom dưới 5 km gần bạn',
      city: city ?? 'Toàn quốc',
      distance: 'Dưới 5 km',
    },
  };
}

function getGuide3DReply(): Omit<AiConciergeMessage, 'id' | 'sender'> {
  return {
    text: 'Trải nghiệm Showroom 3D và xoay xe 360° trên ShowSpace 3D cực kỳ trực quan với 3 bước đơn giản:',
    highlights: [
      'Bước 1 — Bước vào Showroom 3D: Chọn bất kỳ đại lý nào trong 14 showroom để đi dạo toàn cảnh sảnh trưng bày thực tế.',
      'Bước 2 — Chạm vào xe để Xoay 360°: Kéo tay/chuột xoay quanh xe, bấm + / − hoặc chụm ngón tay để phóng to cận cảnh mâm, đèn, yên xe.',
      'Bước 3 — Đổi màu sơn & Đặt lịch: Chọn góc nhanh (Đầu xe, Hông xe, Đuôi xe, Cận cảnh), đổi màu sơn trực tiếp và đặt lịch lái thử.',
    ],
    showroomIds: ['sr-hanoi-1', 'sr-hcm-1'],
    vehicleIds: ['volvo-xc40', 'honda-vision'],
  };
}

function getEvVsGasReply(): Omit<AiConciergeMessage, 'id' | 'sender'> {
  const evVehicles = VEHICLES.filter((v) => v.isElectric);
  return {
    text: `Hiện ShowSpace 3D có ${evVehicles.length} dòng xe điện thông minh (chi phí sạc thấp, vận hành êm ái) và 3 dòng xe xăng / mild-hybrid bền bỉ:`,
    highlights: [
      'Xe điện (VinFast VF 5 Plus, VF 6 Plus, Feliz S): Êm tuyệt đối, nhiều công nghệ ADAS & trợ lý giọng nói, tiết kiệm chi phí vận hành.',
      'Xe xăng & Mild-Hybrid (Honda Vision 110, SH 160i ABS, Volvo XC40): Đổ xăng nhanh mọi tuyến đường, giữ giá và linh hoạt đi xa.',
    ],
    vehicleIds: ['vf-5-plus', 'vf-6-plus', 'vf-feliz-s'],
    filterAction: {
      label: 'Lọc nhanh danh mục Xe điện',
      category: 'Xe điện',
    },
  };
}

export function generateReplyForQuickPrompt(
  promptId: AiQuickActionId,
  selectedCity: CityFilter = 'Toàn quốc'
): AiConciergeMessage {
  const id = `ai-${promptId}-${Date.now()}`;
  switch (promptId) {
    case 'budget':
      return { id, sender: 'assistant', ...getBudgetReply() };
    case 'nearest-showroom':
      return {
        id,
        sender: 'assistant',
        ...getNearestShowroomReply(selectedCity),
      };
    case 'guide-3d':
      return { id, sender: 'assistant', ...getGuide3DReply() };
    case 'ev-vs-gas':
      return { id, sender: 'assistant', ...getEvVsGasReply() };
  }
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function generateAiConciergeReply(
  rawInput: string,
  selectedCity: CityFilter = 'Toàn quốc'
): AiConciergeMessage {
  const text = normalizeVietnamese(rawInput.trim());
  const id = `ai-reply-${Date.now()}`;

  if (!text) {
    return createInitialWelcomeMessage();
  }

  // City-specific showroom requests
  const cityMatchers: Array<{ city: CityFilter; keywords: string[] }> = [
    { city: 'Hà Nội', keywords: ['ha noi', 'hanoi', 'tay ho', 'long bien', 'cau giay'] },
    { city: 'TP. Hồ Chí Minh', keywords: ['ho chi minh', 'hcm', 'sai gon', 'saigon', 'quan 1', 'quan 7', 'thu duc'] },
    { city: 'Đà Nẵng', keywords: ['da nang', 'danang', 'hai chau', 'son tra', 'ngu hanh son', 'cau rong'] },
    { city: 'Hải Phòng', keywords: ['hai phong', 'haiphong', 'hong bang'] },
    { city: 'Cần Thơ', keywords: ['can tho', 'cantho', 'ninh kieu'] },
  ];

  for (const matcher of cityMatchers) {
    if (matcher.keywords.some((kw) => text.includes(kw))) {
      const cityShowrooms = SHOWROOMS.filter((s) => s.city === matcher.city);
      return {
        id,
        sender: 'assistant',
        text: `Tại ${matcher.city}, hệ thống ShowSpace 3D hiện có ${cityShowrooms.length} showroom đang mở cửa trực tuyến. Bạn có thể bước vào sảnh 3D ngay dưới đây:`,
        showroomIds: cityShowrooms.slice(0, 3).map((s) => s.id),
        filterAction: {
          label: `Lọc showroom ${matcher.city} trên Trang chủ`,
          city: matcher.city,
        },
      };
    }
  }

  // Direct vehicle model matching
  const matchedVehicles: Vehicle[] = VEHICLES.filter((v) => {
    const hay = normalizeVietnamese(`${v.name} ${v.brand} ${v.category}`);
    if (text.includes('vision') && v.id === 'honda-vision') return true;
    if ((text.includes('sh ') || text.includes('sh160') || text === 'sh') && v.id === 'honda-sh-160i') return true;
    if (text.includes('feliz') && v.id === 'vf-feliz-s') return true;
    if ((text.includes('vf5') || text.includes('vf 5')) && v.id === 'vf-5-plus') return true;
    if ((text.includes('vf6') || text.includes('vf 6')) && v.id === 'vf-6-plus') return true;
    if ((text.includes('volvo') || text.includes('xc40')) && v.id === 'volvo-xc40') return true;
    return text.length >= 4 && hay.includes(text);
  });

  if (matchedVehicles.length > 0) {
    const names = matchedVehicles
      .map((v) => `${v.name} (${formatVnd(v.priceVnd)})`)
      .join(', ');
    return {
      id,
      sender: 'assistant',
      text: `Mình tìm thấy mẫu xe khớp nhu cầu của bạn: ${names}. Chạm trực tiếp vào thẻ xe bên dưới để xoay 360°, soi điểm nhấn và đổi màu sơn thực tế nhé:`,
      vehicleIds: matchedVehicles.map((v) => v.id),
    };
  }

  // Budget / price range intent
  if (
    text.includes('gia') ||
    text.includes('trieu') ||
    text.includes('ty') ||
    text.includes('ngan sach') ||
    text.includes('re')
  ) {
    if (text.includes('duoi 50') || text.includes('40 trieu') || text.includes('30 trieu') || text.includes('re')) {
      const budgetBikes = VEHICLES.filter((v) => v.priceVnd <= 50_000_000);
      return {
        id,
        sender: 'assistant',
        text: 'Trong tầm giá dưới 50 triệu, bạn có 2 lựa chọn xe đô thị cực kỳ đáng cân nhắc và tiết kiệm chi phí vận hành:',
        vehicleIds: budgetBikes.map((v) => v.id),
        filterAction: {
          label: 'Xem nhóm Xe máy trên Trang chủ',
          category: 'Xe máy',
        },
      };
    }
    return { id, sender: 'assistant', ...getBudgetReply() };
  }

  // 3D / 360 / guide intent
  if (
    text.includes('3d') ||
    text.includes('360') ||
    text.includes('huong dan') ||
    text.includes('cach vao') ||
    text.includes('xoay')
  ) {
    return { id, sender: 'assistant', ...getGuide3DReply() };
  }

  // Nearest showroom / map intent
  if (
    text.includes('gan') ||
    text.includes('showroom') ||
    text.includes('ban do') ||
    text.includes('dia chi') ||
    text.includes('dai ly')
  ) {
    return {
      id,
      sender: 'assistant',
      ...getNearestShowroomReply(selectedCity),
    };
  }

  // EV vs Petrol or category queries
  if (text.includes('dien') || text.includes('vinfast') || text.includes('ev')) {
    return { id, sender: 'assistant', ...getEvVsGasReply() };
  }

  if (text.includes('xe may') || text.includes('tay ga') || text.includes('honda')) {
    const scooters = VEHICLES.filter((v) => v.bodyType === 'scooter');
    return {
      id,
      sender: 'assistant',
      text: `ShowSpace 3D hiện có ${scooters.length} mẫu xe máy & xe máy điện sẵn sàng xem 360° chi tiết:`,
      vehicleIds: scooters.map((v) => v.id),
      filterAction: {
        label: 'Lọc danh mục Xe máy',
        category: 'Xe máy',
      },
    };
  }

  if (text.includes('o to') || text.includes('oto') || text.includes('suv') || text.includes('xe hoi')) {
    const cars = VEHICLES.filter((v) => v.bodyType === 'car');
    return {
      id,
      sender: 'assistant',
      text: `Dưới đây là ${cars.length} mẫu ô tô SUV / Crossover nổi bật đang trưng bày tại hệ thống Showroom 3D:`,
      vehicleIds: cars.map((v) => v.id),
      filterAction: {
        label: 'Lọc danh mục Ô tô',
        category: 'Ô tô',
      },
    };
  }

  // Warm helpful fallback
  return {
    id,
    sender: 'assistant',
    text: 'Mình đã ghi nhận câu hỏi của bạn! Bạn có thể chọn nhanh một trong các gợi ý bên dưới hoặc nhập tên xe (ví dụ: "Honda Vision", "VF 5", "Volvo XC40") hay thành phố ("Hà Nội", "TP.HCM", "Đà Nẵng") để mình hỗ trợ chính xác nhất nhé.',
    highlights: [
      'Gợi ý xe theo tầm giá từ 29,7 triệu đến 1,79 tỷ',
      `Tìm nhanh đại lý gần bạn trong ${SHOWROOMS.length} showroom toàn quốc`,
      'Hướng dẫn trải nghiệm đi dạo Showroom 3D & xem 360°',
    ],
  };
}
