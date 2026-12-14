import { clusterShowrooms, getMapZoomLevel } from './cluster';
import { SHOWROOMS } from '../data/showrooms';
import { Showroom } from '../types/models';

describe('getMapZoomLevel', () => {
  it('maps continuous scales into levels 0, 1, and 2', () => {
    expect(getMapZoomLevel(1.0)).toBe(0);
    expect(getMapZoomLevel(1.34)).toBe(0);
    expect(getMapZoomLevel(1.35)).toBe(1);
    expect(getMapZoomLevel(1.99)).toBe(1);
    expect(getMapZoomLevel(2.0)).toBe(2);
    expect(getMapZoomLevel(3.0)).toBe(2);
  });
});

describe('clusterShowrooms', () => {
  it('returns an empty list for empty input', () => {
    expect(clusterShowrooms([], 1.0)).toEqual([]);
  });

  it('clusters dense Da Nang showrooms at zoom scale 1.0 and propagates hasHot', () => {
    const clusters = clusterShowrooms(SHOWROOMS, 1.0);
    // 9 showrooms across Da Nang should compress into fewer buckets at overview zoom
    expect(clusters.length).toBeLessThan(SHOWROOMS.length);

    const multiClusters = clusters.filter((c) => c.isCluster);
    expect(multiClusters.length).toBeGreaterThan(0);

    for (const cluster of multiClusters) {
      expect(cluster.count).toBe(cluster.items.length);
      expect(cluster.count).toBeGreaterThan(1);
      expect(cluster.hasHot).toBe(cluster.items.some((s) => s.type === 'hot'));
    }
  });

  it('un-clusters showrooms as zoom increases to level 1 and level 2', () => {
    const overview = clusterShowrooms(SHOWROOMS, 1.0);
    const level1 = clusterShowrooms(SHOWROOMS, 1.6);
    const level2 = clusterShowrooms(SHOWROOMS, 2.2);

    expect(level1.length).toBeGreaterThanOrEqual(overview.length);
    expect(level2.length).toBe(SHOWROOMS.length);
    expect(level2.every((c) => !c.isCluster && c.count === 1)).toBe(true);
  });

  it('marks non-hot clusters with hasHot = false', () => {
    const verifiedPair: Showroom[] = [
      { ...SHOWROOMS[2], id: 'v1', x: 10, y: 10, type: 'verified' },
      { ...SHOWROOMS[6], id: 'v2', x: 12, y: 12, type: 'verified' },
    ];
    const clusters = clusterShowrooms(verifiedPair, 1.0);
    expect(clusters).toHaveLength(1);
    expect(clusters[0].isCluster).toBe(true);
    expect(clusters[0].hasHot).toBe(false);
  });
});
