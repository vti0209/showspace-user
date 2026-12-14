import type { ColorToken } from '../theme';

export type VehicleCategory = 'Xe máy' | 'Ô tô' | 'Xe điện';
export type CategoryFilter = 'Tất cả' | VehicleCategory;

export type VehicleBodyType = 'car' | 'scooter' | 'sportbike';

export type Vehicle3DShape =
  | 'suv-luxury'
  | 'suv-compact'
  | 'crossover-ev'
  | 'scooter-compact'
  | 'scooter-flagship';

export type PhotoAssetKey =
  | 'vehicleWhiteSuv'
  | 'vehicleBlueEv'
  | 'vehicleScooter'
  | 'showroomHallMain'
  | 'showroomEvPanorama'
  | 'showroomMotoHall';

export type CameraPresetId =
  | 'overview'
  | 'front'
  | 'side'
  | 'rear'
  | 'closeup';

export interface VehiclePaintOption {
  id: string;
  name: string;
  colorToken: ColorToken;
  versionName: string;
  priceDeltaVnd: number;
}

export interface VehiclePartHotspot3D {
  id: string;
  label: string;
  title: string;
  detail: string;
  metricValue: string;
  /** Tọa độ 3D [x, y, z] tương đối quanh tâm xe */
  position: [number, number, number];
  focusPreset: CameraPresetId;
}

export interface VehicleDimensions {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  groundClearanceMm: number;
  seatOrCabinNote: string;
}

export interface VehicleSpecs {
  powertrain: string;
  powerOrOutput: string;
  rangeOrTank: string;
  topSpeed: string;
  weightKg: number;
  transmission: string;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  bodyType: VehicleBodyType;
  shape3D: Vehicle3DShape;
  isElectric: boolean;
  priceVnd: number;
  finishName: string;
  finishToken: ColorToken;
  paintOptions: VehiclePaintOption[];
  hotspots3D: VehiclePartHotspot3D[];
  photoKey: PhotoAssetKey;
  showroomId: string;
  tagline: string;
  features: string[];
  specs: VehicleSpecs;
  dimensions: VehicleDimensions;
  framesCount: number;
  engineProfile: 'ev' | 'scooter' | 'sport';
}

export type ShowroomType = 'verified' | 'hot';
export type MapFilter = 'Tất cả' | 'Đã xác thực' | 'Đang hot';

export type RegionFilter = 'Toàn quốc' | 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';
export type CityName =
  | 'Hà Nội'
  | 'TP. Hồ Chí Minh'
  | 'Đà Nẵng'
  | 'Hải Phòng'
  | 'Cần Thơ';
export type CityFilter = 'Toàn quốc' | CityName;
export type DistanceFilter = 'Mọi khoảng cách' | 'Dưới 5 km' | 'Dưới 15 km';

export interface ShowroomHotspot {
  id: string;
  yawDeg: number;
  yPct: number;
  label: string;
  kind: 'vehicle' | 'zone';
  vehicleId?: string;
  description?: string;
}

export interface Showroom3DBay {
  vehicleId: string;
  /** Vị trí bệ trưng bày [x, y, z] trong sảnh 3D rộng rãi (đơn vị mét) */
  position: [number, number, number];
  /** Góc xoay thân xe trên bệ (radian) */
  rotationY: number;
}

export interface ShowroomWaypoint {
  id: string;
  label: string;
  /** Vị trí mắt người đứng [x, y, z] trong sảnh */
  cameraPos: [number, number, number];
  /** Điểm nhìn [x, y, z] */
  lookAt: [number, number, number];
}

export interface Showroom {
  id: string;
  name: string;
  /** Tọa độ chuẩn hóa 0-100 trên bản đồ khu vực/toàn quốc */
  x: number;
  y: number;
  /** Tọa độ chuẩn hóa 0-100 khi xem chế độ bản đồ Toàn quốc */
  nationalX: number;
  nationalY: number;
  region: Exclude<RegionFilter, 'Toàn quốc'>;
  city: CityName;
  district: string;
  address: string;
  type: ShowroomType;
  liveViewers: number;
  rating: number;
  distanceKm: number;
  featuredVehicleId: string;
  vehicleIds: string[];
  panoramaKey: PhotoAssetKey;
  floorZones: Array<{ label: string; yawDeg: number }>;
  hotspots: ShowroomHotspot[];
  bays3D: Showroom3DBay[];
  waypoints3D: ShowroomWaypoint[];
  aiReceptionistGreeting: string;
}

export interface UserProfile {
  id: string;
  name: string;
  emailOrPhone: string;
  roleLabel: 'Thành viên';
}

export type BookingDay = 'Hôm nay' | 'Ngày mai' | 'Thứ Bảy';
export type BookingTime = '09:00' | '10:30' | '14:00' | '16:30';

export interface ConsultationBooking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  showroomId: string;
  showroomName: string;
  day: BookingDay;
  time: BookingTime;
  status: 'Đã xác nhận';
  createdAtIso: string;
}

export interface BannerItem {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetRoute: string;
  accentRole: 'primary' | 'accent' | 'teal';
}
