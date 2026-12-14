import { BannerItem, BookingDay, BookingTime } from '../types/models';

export const HOME_BANNERS: BannerItem[] = [
  {
    id: 'banner-360',
    tag: 'KHÔNG GIAN SHOWROOM 3D MỚI',
    title: 'Bước vào đại sảnh Showroom 3D rộng rãi trên toàn quốc.',
    subtitle: 'Đi dạo tự do giữa các bệ xe, xoay 360° mượt mà, zoom cận cảnh từng chi tiết và đổi màu sơn trực tiếp.',
    ctaLabel: 'Vào Showroom 3D',
    targetRoute: '/showroom/sr-hanoi-1',
    accentRole: 'primary',
  },
  {
    id: 'banner-booking',
    tag: '14 SHOWROOM TOÀN QUỐC',
    title: 'Tìm đại lý Hà Nội, TP.HCM, Đà Nẵng, Hải Phòng, Cần Thơ',
    subtitle: 'Lọc nhanh theo tỉnh/thành, quận/huyện, khoảng cách và đặt lịch tư vấn chỉ với một chạm.',
    ctaLabel: 'Mở bản đồ toàn quốc',
    targetRoute: '/(tabs)/map',
    accentRole: 'accent',
  },
  {
    id: 'banner-ai',
    tag: 'XOAY 3D & SO SÁNH KÍCH THƯỚC',
    title: 'Zoom cận cảnh mâm, đèn, khoang lái & đổi màu sơn 3D',
    subtitle: 'Chạm vào điểm hotspot ngay trên thân xe 3D để xem thông số và kích thước thực tế.',
    ctaLabel: 'Trải nghiệm xe 3D',
    targetRoute: '/vehicle/volvo-xc40',
    accentRole: 'teal',
  },
];

export const BOOKING_DAYS: BookingDay[] = ['Hôm nay', 'Ngày mai', 'Thứ Bảy'];
export const BOOKING_TIMES: BookingTime[] = ['09:00', '10:30', '14:00', '16:30'];

export const PLAYER_LOCATION = {
  x: 50,
  y: 50,
  city: 'Toàn quốc',
} as const;
