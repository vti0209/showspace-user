import { sanitizeVietnameseSpeechText } from './aiVoiceSpeech';

describe('aiVoiceSpeech — Vietnamese speech text normalization', () => {
  it('expands Vietnamese automotive units, prices, and symbols naturally', () => {
    const out = sanitizeVietnameseSpeechText(
      'Xem 360° · TP.HCM · 24/7 · giá 36990000 ₫ — D×R×C'
    );
    expect(out).toContain('360 độ');
    expect(out).toContain('Thành phố Hồ Chí Minh');
    expect(out).toContain('24 trên 7');
    expect(out).toContain('36990000 đồng');
    expect(out).toContain('dài rộng cao');
  });
});
