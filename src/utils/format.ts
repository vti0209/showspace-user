export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} ₫`;
}

export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1)} km`;
}

export function formatMmToMeters(mm: number): string {
  return `${(mm / 1000).toFixed(2)} m`;
}

export function formatDegrees(deg: number): string {
  const normalized = ((Math.round(deg) % 360) + 360) % 360;
  return `${normalized}°`;
}
