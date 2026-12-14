import {
  AI_QUICK_PROMPTS,
  createInitialWelcomeMessage,
  generateAiConciergeReply,
  generateReplyForQuickPrompt,
} from './aiConciergeEngine';

describe('aiConciergeEngine — Vietnamese AI showroom assistant', () => {
  it('returns welcome intro mentioning 14 showrooms and core capabilities', () => {
    const welcome = createInitialWelcomeMessage('Trang chủ');
    expect(welcome.sender).toBe('assistant');
    expect(welcome.text).toContain('14');
    expect(welcome.text).toContain('Trang chủ');
    expect(welcome.highlights?.length).toBeGreaterThanOrEqual(3);
  });

  it('answers all quick prompts with actionable vehicles or showrooms', () => {
    for (const prompt of AI_QUICK_PROMPTS) {
      const reply = generateReplyForQuickPrompt(prompt.id);
      expect(reply.sender).toBe('assistant');
      expect(reply.text.length).toBeGreaterThan(20);
      const hasAction =
        (reply.vehicleIds && reply.vehicleIds.length > 0) ||
        (reply.showroomIds && reply.showroomIds.length > 0);
      expect(hasAction).toBe(true);
    }
  });

  it('understands Vietnamese city, budget, and vehicle queries', () => {
    const hanoiReply = generateAiConciergeReply('Showroom ở Hà Nội');
    expect(hanoiReply.showroomIds?.length).toBeGreaterThan(0);
    expect(hanoiReply.filterAction?.city).toBe('Hà Nội');

    const visionReply = generateAiConciergeReply('Cho xem Honda Vision');
    expect(visionReply.vehicleIds).toContain('honda-vision');

    const budgetReply = generateAiConciergeReply('Gợi ý xe dưới 50 triệu');
    expect(budgetReply.vehicleIds).toContain('honda-vision');
    expect(budgetReply.vehicleIds).toContain('vf-feliz-s');
  });
});
