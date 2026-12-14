import { ImageSourcePropType } from 'react-native';
import { PhotoAssetKey } from '../types/models';

export const PHOTO_ASSETS: Record<PhotoAssetKey, ImageSourcePropType> = {
  // Ảnh xe cắt nền trong suốt độ phân giải Full HD
  vehicleWhiteSuv: require('../../assets/images/vehicle-volvo-cutout.png'),
  vehicleBlueEv: require('../../assets/images/vehicle-blue-ev-cutout.png'),
  vehicleScooter: require('../../assets/images/vehicle-scooter-cutout.png'),

  // Đại sảnh Showroom 3D Full HD thực tế tại Việt Nam
  showroomHallMain: require('../../assets/images/showroom-vietnam-flagship-clean.jpg'),
  showroomEvPanorama: require('../../assets/images/showroom-showspace-flagship.jpg'),
  showroomMotoHall: require('../../assets/images/showroom-vietnam-mixed.jpg'),
};

/**
 * Ảnh không gian sảnh Showroom Full HD trống góc rộng dùng làm nền hiển thị
 * đồng nhất cho mọi xe cắt nền trên khung xem chi tiết 360°.
 */
export const SHOWROOM_STAGE_HD: ImageSourcePropType = require('../../assets/images/showroom-stage-hd.jpg');
