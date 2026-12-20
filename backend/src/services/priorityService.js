/**
 * AI-Driven Priority Scoring Engine
 *
 * Computes a deterministic, explainable priority score (0-100) for manufacturing
 * production orders based on:
 *  1. Due Date Urgency (0-65 pts)
 *  2. Batch Quantity Capacity Load (0-25 pts)
 *  3. Execution Momentum / Bottleneck Risk (0-10 pts)
 *
 * Completed orders always return 0 ("Done") so active bottlenecks remain prioritized.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseIsoDateUtc(dateStr) {
  const [year, month, day] = String(dateStr).split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function getDaysUntilDue(dueDateStr, referenceDate = new Date()) {
  const refUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const dueUtc = parseIsoDateUtc(dueDateStr);
  return Math.round((dueUtc - refUtc) / MS_PER_DAY);
}

function computeUrgencyScore(daysUntilDue) {
  if (daysUntilDue < 0) return 65;
  if (daysUntilDue === 0) return 62;
  if (daysUntilDue === 1) return 59;
  if (daysUntilDue === 2) return 55;
  if (daysUntilDue <= 4) return 48;
  if (daysUntilDue <= 7) return 38;
  if (daysUntilDue <= 10) return 28;
  if (daysUntilDue <= 14) return 20;
  if (daysUntilDue <= 21) return 12;
  return 6;
}

function computeVolumeScore(quantity) {
  if (quantity >= 1000) return 25;
  if (quantity >= 500) return 20;
  if (quantity >= 200) return 15;
  if (quantity >= 50) return 10;
  return 5;
}

function computeRiskScore(status, daysUntilDue) {
  if (status === 'Pending') {
    if (daysUntilDue <= 5) return 10;
    return 4;
  }
  if (status === 'In Progress') {
    return 3;
  }
  return 0;
}

function mapScoreToLevel(score, status) {
  if (status === 'Completed' || score === 0) return 'Done';
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

function buildRationale({ status, daysUntilDue, quantity, level }) {
  if (status === 'Completed') {
    return 'Order fulfilled; no active scheduling priority required.';
  }

  const timePhrase =
    daysUntilDue < 0
      ? `Overdue by ${Math.abs(daysUntilDue)} day(s)`
      : daysUntilDue === 0
        ? 'Due today'
        : `Due in ${daysUntilDue} day(s)`;

  const volumePhrase =
    quantity >= 500
      ? `high-volume batch (${quantity.toLocaleString('en-US')} units)`
      : quantity >= 200
        ? `medium-volume batch (${quantity.toLocaleString('en-US')} units)`
        : `compact batch (${quantity.toLocaleString('en-US')} units)`;

  const riskPhrase =
    status === 'Pending' && daysUntilDue <= 5
      ? 'not yet started — immediate line allocation recommended'
      : status === 'In Progress'
        ? 'actively in production'
        : 'queued for scheduling';

  return `${level} priority: ${timePhrase}, ${volumePhrase}, ${riskPhrase}.`;
}

function calculatePriority(order, referenceDate = new Date()) {
  const status = order.status || 'Pending';
  const quantity = Number(order.quantity) || 0;
  const dueDate = order.dueDate || order.due_date;
  const daysUntilDue = getDaysUntilDue(dueDate, referenceDate);

  if (status === 'Completed') {
    return {
      score: 0,
      level: 'Done',
      breakdown: {
        urgencyScore: 0,
        volumeScore: 0,
        riskScore: 0,
        daysUntilDue,
        rationale: buildRationale({ status, daysUntilDue, quantity, level: 'Done' }),
      },
    };
  }

  const urgencyScore = computeUrgencyScore(daysUntilDue);
  const volumeScore = computeVolumeScore(quantity);
  const riskScore = computeRiskScore(status, daysUntilDue);
  const score = Math.min(100, Math.max(1, urgencyScore + volumeScore + riskScore));
  const level = mapScoreToLevel(score, status);

  return {
    score,
    level,
    breakdown: {
      urgencyScore,
      volumeScore,
      riskScore,
      daysUntilDue,
      rationale: buildRationale({ status, daysUntilDue, quantity, level }),
    },
  };
}

module.exports = {
  calculatePriority,
  getDaysUntilDue,
};
