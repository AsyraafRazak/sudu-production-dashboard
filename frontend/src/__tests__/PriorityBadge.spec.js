import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PriorityBadge from '../components/PriorityBadge.vue';

describe('PriorityBadge.vue', () => {
  const criticalPriority = {
    score: 95,
    level: 'Critical',
    breakdown: {
      urgencyScore: 65,
      volumeScore: 20,
      riskScore: 10,
      daysUntilDue: -1,
      rationale: 'Critical priority: Overdue by 1 day(s), high-volume batch (850 units).',
    },
  };

  it('renders priority level and numeric score', () => {
    const wrapper = mount(PriorityBadge, {
      props: { priority: criticalPriority, orderCode: 'ORD-1001' },
    });

    expect(wrapper.text()).toContain('Critical');
    expect(wrapper.text()).toContain('(95)');
    expect(wrapper.find('[role="region"]').exists()).toBe(false);
  });

  it('toggles accessible AI breakdown popover on click', async () => {
    const wrapper = mount(PriorityBadge, {
      props: { priority: criticalPriority, orderCode: 'ORD-1001' },
    });

    const button = wrapper.find('button');
    expect(button.attributes('aria-expanded')).toBe('false');

    await button.trigger('click');

    expect(button.attributes('aria-expanded')).toBe('true');
    const region = wrapper.find('[role="region"]');
    expect(region.exists()).toBe(true);
    expect(region.text()).toContain('65 / 65');
    expect(region.text()).toContain('20 / 25');
    expect(region.text()).toContain('10 / 10');
    expect(region.text()).toContain('Overdue by 1 day(s)');
  });
});
