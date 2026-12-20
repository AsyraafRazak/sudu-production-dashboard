const { calculatePriority } = require('../src/services/priorityService');

describe('priorityService.calculatePriority', () => {
  const fixedNow = new Date('2026-12-19T00:00:00.000Z');

  test('scores overdue high-volume pending order as Critical (100)', () => {
    const result = calculatePriority(
      { status: 'Pending', quantity: 1200, dueDate: '2026-12-17' },
      fixedNow
    );

    expect(result.score).toBe(100);
    expect(result.level).toBe('Critical');
    expect(result.breakdown.urgencyScore).toBe(65);
    expect(result.breakdown.volumeScore).toBe(25);
    expect(result.breakdown.riskScore).toBe(10);
    expect(result.breakdown.daysUntilDue).toBe(-2);
  });

  test('scores completed orders as 0 (Done) regardless of due date or quantity', () => {
    const result = calculatePriority(
      { status: 'Completed', quantity: 5000, dueDate: '2026-12-01' },
      fixedNow
    );

    expect(result.score).toBe(0);
    expect(result.level).toBe('Done');
    expect(result.breakdown.urgencyScore).toBe(0);
    expect(result.breakdown.volumeScore).toBe(0);
  });

  test('scores distant small-batch order as Low priority', () => {
    const result = calculatePriority(
      { status: 'Pending', quantity: 30, dueDate: '2027-01-25' },
      fixedNow
    );

    expect(result.score).toBe(15);
    expect(result.level).toBe('Low');
    expect(result.breakdown.rationale).toContain('Low priority');
  });

  test('weights pending orders near deadline higher than in-progress orders', () => {
    const pending = calculatePriority(
      { status: 'Pending', quantity: 300, dueDate: '2026-12-22' },
      fixedNow
    );
    const inProgress = calculatePriority(
      { status: 'In Progress', quantity: 300, dueDate: '2026-12-22' },
      fixedNow
    );

    expect(pending.score).toBeGreaterThan(inProgress.score);
    expect(pending.breakdown.riskScore).toBe(10);
    expect(inProgress.breakdown.riskScore).toBe(3);
  });
});
