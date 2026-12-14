import { VEHICLES } from '../../data/vehicles';
import {
  computeFittedStageFrame,
  getHotspotStageAnchor,
  getPresetCameraTarget,
  getVehicleMediaProfile,
  VIEWER_STUDIO_THEME,
} from './viewerStageConfig';

describe('viewerStageConfig — unified studio viewer framing across all vehicles', () => {
  it('synchronizes canvas and inner stage background color cleanly', () => {
    expect(VIEWER_STUDIO_THEME.canvasBackground).toBe(
      VIEWER_STUDIO_THEME.stageBackground
    );
  });

  it('fits every car and scooter inside mobile and desktop bounds without cropping or overflow', () => {
    const viewports = [
      { width: 358, height: 384 },
      { width: 1048, height: 560 },
    ];

    for (const vehicle of VEHICLES) {
      const profile = getVehicleMediaProfile(vehicle);
      expect(profile.resizeMode).toBe('contain');

      for (const vp of viewports) {
        const frame = computeFittedStageFrame(vehicle, vp);
        expect(frame.width).toBeGreaterThan(0);
        expect(frame.height).toBeGreaterThan(0);
        expect(frame.width).toBeLessThanOrEqual(vp.width);
        expect(frame.height).toBeLessThanOrEqual(vp.height);
        const aspectDelta = Math.abs(
          frame.width / frame.height - profile.naturalAspectRatio
        );
        expect(aspectDelta).toBeLessThan(0.03);
      }
    }
  });

  it('provides valid bounded hotspot anchors and overview camera presets for every vehicle', () => {
    const vp = { width: 358, height: 384 };

    for (const vehicle of VEHICLES) {
      const frame = computeFittedStageFrame(vehicle, vp);
      const overview = getPresetCameraTarget(vehicle, 'overview', frame, vp);
      expect(overview).toEqual({
        zoom: 1,
        panX: 0,
        panY: 0,
        yawDeg: 0,
        pitchDeg: 0,
      });

      vehicle.hotspots3D.forEach((spot, idx) => {
        const anchor = getHotspotStageAnchor(vehicle, spot, idx);
        expect(anchor.xPct).toBeGreaterThanOrEqual(15);
        expect(anchor.xPct).toBeLessThanOrEqual(75);
        expect(anchor.yPct).toBeGreaterThanOrEqual(20);
        expect(anchor.yPct).toBeLessThanOrEqual(80);
        expect(anchor.focusZoom).toBeGreaterThan(1.5);
      });
    }
  });
});
