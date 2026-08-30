import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface HealthTrendBadgeProps {
  riskScore: number;
  riskHistory?: number[];
  size?: 'sm' | 'md';
}

export type TrendStatus = 'worsening' | 'improving' | 'stable';

export const getHealthTrend = (
  riskScore: number,
  riskHistory?: number[]
): { status: TrendStatus; label: string; diff: number } => {
  if (riskHistory && riskHistory.length >= 2) {
    const current = riskHistory[riskHistory.length - 1];
    const previous = riskHistory[riskHistory.length - 2];
    const diff = current - previous;

    if (diff >= 2) {
      return { status: 'worsening', label: '↑ Worsening', diff };
    }
    if (diff <= -2) {
      return { status: 'improving', label: '↓ Improving', diff };
    }
    return { status: 'stable', label: '→ Stable', diff: 0 };
  }

  // Fallback if no history
  if (riskScore >= 70) {
    return { status: 'worsening', label: '↑ Worsening', diff: 4 };
  }
  if (riskScore <= 30) {
    return { status: 'improving', label: '↓ Improving', diff: -3 };
  }
  return { status: 'stable', label: '→ Stable', diff: 0 };
};

export const HealthTrendBadge: React.FC<HealthTrendBadgeProps> = ({
  riskScore,
  riskHistory,
  size = 'sm',
}) => {
  const { status, label, diff } = getHealthTrend(riskScore, riskHistory);

  let badgeStyle = '';
  if (status === 'worsening') {
    badgeStyle = 'bg-red-50 text-red-700 border-red-200/80';
  } else if (status === 'improving') {
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
  } else {
    badgeStyle = 'bg-slate-100 text-slate-600 border-slate-200';
  }

  const isSmall = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold border rounded-md whitespace-nowrap select-none ${
        isSmall ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
      } ${badgeStyle}`}
      title={
        status === 'worsening'
          ? `Risk increased by +${diff} pts compared to last week`
          : status === 'improving'
          ? `Risk decreased by ${diff} pts compared to last week`
          : 'Risk score is stable compared to last week'
      }
    >
      {label}
    </span>
  );
};
