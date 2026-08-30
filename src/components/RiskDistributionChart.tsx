import React from 'react';
import { CustomerAccount } from '../types';
import { Layers } from 'lucide-react';

interface RiskDistributionChartProps {
  accounts: CustomerAccount[];
  activeRange: string | null;
  onSelectRange: (range: string | null) => void;
}

export const RiskDistributionChart: React.FC<RiskDistributionChartProps> = ({
  accounts,
  activeRange,
  onSelectRange,
}) => {
  const total = accounts.length || 1;

  const tiers = [
    { id: 'critical', label: 'Critical', range: '80–100', min: 80, max: 100, color: 'text-red-600', barBg: 'bg-red-500', badgeBg: 'bg-red-50' },
    { id: 'high', label: 'High', range: '60–79', min: 60, max: 79, color: 'text-red-500', barBg: 'bg-red-400', badgeBg: 'bg-red-50/50' },
    { id: 'moderate', label: 'Moderate', range: '40–59', min: 40, max: 59, color: 'text-amber-600', barBg: 'bg-amber-400', badgeBg: 'bg-amber-50' },
    { id: 'low', label: 'Low', range: '20–39', min: 20, max: 39, color: 'text-emerald-600', barBg: 'bg-emerald-400', badgeBg: 'bg-emerald-50' },
    { id: 'minimal', label: 'Minimal', range: '0–19', min: 0, max: 19, color: 'text-emerald-700', barBg: 'bg-emerald-600', badgeBg: 'bg-emerald-50/80' },
  ];

  const tierData = tiers.map(tier => {
    const matching = accounts.filter(a => a.riskScore >= tier.min && a.riskScore <= tier.max);
    const count = matching.length;
    const mrr = matching.reduce((sum, a) => sum + a.mrr, 0);
    const pct = Math.round((count / total) * 100);
    return { ...tier, count, mrr, pct };
  });

  const maxCount = Math.max(...tierData.map(t => t.count), 1);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Risk Score Tier Breakdown
          </h2>
          <span className="text-xs text-slate-400 font-normal">
            ({accounts.length} active cohorts)
          </span>
        </div>

        {activeRange && (
          <button
            onClick={() => onSelectRange(null)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 cursor-pointer"
          >
            Clear Tier Filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {tierData.map((tier) => {
          const isSelected = activeRange === tier.id;
          const heightRatio = Math.max(16, (tier.count / maxCount) * 100);

          return (
            <div
              key={tier.id}
              onClick={() => onSelectRange(isSelected ? null : tier.id)}
              className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-200'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className={`font-bold ${tier.color}`}>{tier.label}</span>
                <span className="text-[11px] font-semibold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                  {tier.range}
                </span>
              </div>

              <div className="my-2 h-10 bg-white rounded flex items-end p-1 border border-slate-200/60">
                <div
                  className={`w-full ${tier.barBg} rounded-t transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white`}
                  style={{ height: `${heightRatio}%` }}
                >
                  {tier.count > 0 ? tier.count : ''}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                <span>{tier.count} accts</span>
                <span className="font-semibold text-slate-700">{tier.pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

