import { Showroom } from '../types/models';

export interface MapCluster {
  id: string;
  x: number;
  y: number;
  items: Showroom[];
  count: number;
  hasHot: boolean;
  isCluster: boolean;
}

/**
 * Determines discrete zoom level from continuous pinch/button scale.
 * - 0: Overview (clustered in dense districts)
 * - 1: District zoom (labels shown, smaller grid cell)
 * - 2: Street zoom (fully un-clustered)
 */
export function getMapZoomLevel(scale: number): 0 | 1 | 2 {
  if (scale >= 2.0) return 2;
  if (scale >= 1.35) return 1;
  return 0;
}

/**
 * Grid-based showroom clustering in normalized 0..100 coordinates.
 * Cell size shrinks as zoom scale increases so tapping a cluster zooms in and un-clusters it.
 */
export function clusterShowrooms(
  showrooms: Showroom[],
  zoomScale: number
): MapCluster[] {
  if (showrooms.length === 0) return [];

  const level = getMapZoomLevel(zoomScale);

  // At highest zoom level, emit every showroom as an individual marker
  if (level >= 2) {
    return showrooms.map((item) => ({
      id: item.id,
      x: item.x,
      y: item.y,
      items: [item],
      count: 1,
      hasHot: item.type === 'hot',
      isCluster: false,
    }));
  }

  // Cell size in normalized 0..100 map coordinates
  const cellSize = level === 0 ? 14 : 6;
  const buckets = new Map<string, Showroom[]>();

  for (const showroom of showrooms) {
    const gx = Math.floor(showroom.x / cellSize);
    const gy = Math.floor(showroom.y / cellSize);
    const key = `${gx}:${gy}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.push(showroom);
    } else {
      buckets.set(key, [showroom]);
    }
  }

  const clusters: MapCluster[] = [];
  for (const [key, items] of buckets.entries()) {
    const count = items.length;
    const sumX = items.reduce((acc, s) => acc + s.x, 0);
    const sumY = items.reduce((acc, s) => acc + s.y, 0);
    const hasHot = items.some((s) => s.type === 'hot');

    clusters.push({
      id: count === 1 ? items[0].id : `cluster-${key}`,
      x: sumX / count,
      y: sumY / count,
      items,
      count,
      hasHot,
      isCluster: count > 1,
    });
  }

  return clusters;
}
