import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import OrderTable from '../components/OrderTable.vue';

const sampleOrders = [
  {
    id: 1,
    orderCode: 'ORD-1001',
    productName: 'CNC Precision Servo Housing',
    quantity: 1200,
    status: 'Pending',
    dueDate: '2026-12-20',
    priority: {
      score: 94,
      level: 'Critical',
      breakdown: {
        urgencyScore: 59,
        volumeScore: 25,
        riskScore: 10,
        daysUntilDue: 1,
        rationale: 'Critical priority: Due in 1 day(s), high-volume batch.',
      },
    },
  },
  {
    id: 2,
    orderCode: 'ORD-1002',
    productName: 'EV Battery Thermal Cooling Plate',
    quantity: 500,
    status: 'In Progress',
    dueDate: '2026-12-24',
    priority: {
      score: 61,
      level: 'High',
      breakdown: {
        urgencyScore: 38,
        volumeScore: 20,
        riskScore: 3,
        daysUntilDue: 5,
        rationale: 'High priority: Due in 5 day(s), actively in production.',
      },
    },
  },
];

describe('OrderTable.vue', () => {
  it('renders production order rows with code, product name, and status', () => {
    const wrapper = mount(OrderTable, {
      props: { orders: sampleOrders, loading: false },
    });

    expect(wrapper.text()).toContain('ORD-1001');
    expect(wrapper.text()).toContain('CNC Precision Servo Housing');
    expect(wrapper.text()).toContain('1,200');
    expect(wrapper.text()).toContain('EV Battery Thermal Cooling Plate');
  });

  it('emits advance-status when one-click action button is clicked', async () => {
    const wrapper = mount(OrderTable, {
      props: { orders: sampleOrders, loading: false },
    });

    const startBtn = wrapper.find('button[aria-label*="Advance ORD-1001"]');
    expect(startBtn.exists()).toBe(true);

    await startBtn.trigger('click');

    expect(wrapper.emitted('advance-status')).toBeTruthy();
    expect(wrapper.emitted('advance-status')[0][0]).toMatchObject({
      id: 1,
      orderCode: 'ORD-1001',
    });
  });

  it('emits change-status when direct status dropdown is changed', async () => {
    const wrapper = mount(OrderTable, {
      props: { orders: sampleOrders, loading: false },
    });

    const select = wrapper.find('#status-select-1');
    await select.setValue('Completed');

    expect(wrapper.emitted('change-status')).toBeTruthy();
    expect(wrapper.emitted('change-status')[0][0]).toEqual({
      order: sampleOrders[0],
      status: 'Completed',
    });
  });
});
