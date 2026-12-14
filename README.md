# ShowSpace 3D — Ứng dụng Khách hàng (B2C Buyer Prototype)

ShowSpace là nền tảng **Showroom ảo 3D / 360° ứng dụng AI** dành cho các đại lý xe tại Việt Nam. Phiên bản Expo (`58.0.5`) + TypeScript này hiện thực hóa **trải nghiệm người mua B2C 100% tiếng Việt** với **hình ảnh sảnh showroom & xe thực tế**: bước vào không gian showroom nhiều mẫu xe ở góc 360°, chạm trực tiếp vào từng xe đang trưng bày tại sảnh, xem kích thước thực tế so với người cao 1,70 m, so sánh thông số cạnh nhau và đặt lịch tư vấn chỉ với một chạm.

## Ảnh chụp giao diện thực tế

| Trang chủ (`Trang chủ`) | Không gian Showroom 360° (`/showroom/[id]`) | Bản đồ Đà Nẵng (`Bản đồ`) |
| :---: | :---: | :---: |
| ![Trang chủ](docs/screenshots/tab_home.png) | ![Showroom 360](docs/screenshots/showroom_360.png) | ![Bản đồ](docs/screenshots/tab_map.png) |

| Chi tiết Xe 360° (`/vehicle/[id]`) | So sánh Xe (`Đã lưu`) | Hồ sơ & Lịch hẹn (`Tôi`) |
| :---: | :---: | :---: |
| ![Chi tiết 360](docs/screenshots/detail_360.png) | ![Đã lưu & So sánh](docs/screenshots/tab_saved.png) | ![Tôi](docs/screenshots/tab_me.png) |

## Hướng dẫn cài đặt & chạy

```bash
npm install
npm test
npm run typecheck
npx expo start --web
```

Chạy trên máy ảo / thiết bị thật (Expo Go / iOS / Android):
```bash
npx expo start
# hoặc
npx expo start --android
npx expo start --ios
```

## Kiểm tra Deep Link & Quét QR
- Từ **Trang chủ → Quét mã QR** (`/qr-scan`): quét mã bằng camera (trên điện thoại) hoặc nhập link `showspace://showroom/sr-haichau-1` / chọn nhanh showroom mẫu trên Web.
- Hoặc truy cập trực tiếp `/showroom/sr-haichau-1` để bước thẳng vào sảnh Showroom 360° không cần đăng nhập.
