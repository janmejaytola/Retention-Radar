import React from 'react';
import { CustomerAccount } from '../types';
import { ShieldAlert, Activity, PieChart, ArrowUpRight } from 'lucide-react';

interface StatsOverviewProps {
  accounts: CustomerAccount[];
  selectedRiskFilter: string;
  onSelectRiskFilter: (risk: string) => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  accounts,
  selectedRiskFilter,
  onSelectRiskFilter,
}) => {
  const total = accounts.length || 1;
  const avgRisk = Number((accounts.reduce((sum, a) => sum + a.riskScore, 0) / total).toFixed(1));
  
  const highRisk = accounts.filter(a => a.riskScore >= 65);
  const mediumRisk = accounts.filter(a => a.riskScore >= 35 && a.riskScore < 65);
  const lowRisk = accounts.filter(a => a.riskScore < 35);

  const highPct = Math.round((highRisk.length / total) * 100);
  const mediumPct = Math.round((mediumRisk.length / total) * 100);
  const lowPct = 100 - highPct - mediumPct;

  const totalMrr = accounts.reduce((sum, a) => sum + a.mrr, 0);
  const highRiskMrr = highRisk.reduce((sum, a) => sum + a.mrr, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 flex-shrink-0">
      {/* High Risk Accounts Card */}
      <div 
        id="stat-card-high-risk"
        onClick={() => onSelectRiskFilter(selectedRiskFilter === 'high' ? 'all' : 'high')}
        className={`relative overflow-hidden bg-white p-5 sm:p-6 rounded-2xl border transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 group ${
          selectedRiskFilter === 'high'
            ? 'border-rose-400 ring-2 ring-rose-200/80 bg-rose-50/20'
            : 'border-slate-200/80 hover:border-slate-300'
        }`}
      >
        {/* Soft radial glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-rose-500/10 transition-colors" />

        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
            High Risk Accounts
          </p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60">
            {highPct}% of fleet
          </span>
        </div>

        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl sm:text-4xl font-extrabold text-rose-600 font-heading tracking-tight">
            {highRisk.length}
          </span>
          <span className="text-xs font-semibold text-slate-500">
            of {accounts.length} active
          </span>
        </div>

        <p className="text-xs text-slate-600 mt-2 font-medium flex items-center gap-1">
          <span className="font-bold text-rose-700">{formatCurrency(highRiskMrr * 12)}</span>
          <span className="text-slate-400">ARR at acute risk</span>
        </p>
      </div>

      {/* Avg. Risk Score Card */}
      <div 
        id="stat-card-avg-risk"
        onClick={() => onSelectRiskFilter('all')}
        className={`relative overflow-hidden bg-white p-5 sm:p-6 rounded-2xl border transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 group ${
          selectedRiskFilter === 'all'
            ? 'border-indigo-400 ring-2 ring-indigo-100'
            : 'border-slate-200/80 hover:border-slate-300'
        }`}
      >
        {/* Soft radial glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors" />

        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-500" />
            Avg. Risk Index
          </p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
            Weighted
          </span>
        </div>

        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-heading tracking-tight">
            {avgRisk}
          </span>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
            / 100
          </span>
        </div>

        <p className="text-xs text-slate-500 mt-2 font-medium">
          Calibrated across {accounts.length} tracked accounts
        </p>
      </div>

      {/* Risk Distribution Progress Card */}
      <div className="relative overflow-hidden bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 col-span-1 sm:col-span-2 flex flex-col justify-between">
        {/* Soft radial glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-slate-500/5 rounded-full blur-3xl pointer-events-none" />

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-slate-500" />
              Risk Distribution Breakdown
            </p>
            <span className="text-xs font-bold text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
              Total MRR: {formatCurrency(totalMrr)}
            </span>
          </div>

          {/* Continuous Progress Bar with clean pills */}
          <div className="flex h-5 w-full rounded-full overflow-hidden bg-slate-100 border border-slate-200/70 p-0.5 gap-0.5 shadow-2xs">
            <div
              title={`Critical/High Risk: ${highRisk.length} accounts (${highPct}%)`}
              className="h-full bg-rose-500 rounded-l-full transition-all duration-500 hover:brightness-110 cursor-pointer shadow-2xs"
              style={{ width: `${Math.max(highPct, 4)}%` }}
              onClick={() => onSelectRiskFilter(selectedRiskFilter === 'high' ? 'all' : 'high')}
            />
            <div
              title={`Moderate/Warning: ${mediumRisk.length} accounts (${mediumPct}%)`}
              className="h-full bg-amber-400 transition-all duration-500 hover:brightness-110 cursor-pointer shadow-2xs"
              style={{ width: `${Math.max(mediumPct, 4)}%` }}
              onClick={() => onSelectRiskFilter(selectedRiskFilter === 'medium' ? 'all' : 'medium')}
            />
            <div
              title={`Healthy: ${lowRisk.length} accounts (${lowPct}%)`}
              className="h-full bg-emerald-500 rounded-r-full transition-all duration-500 hover:brightness-110 cursor-pointer shadow-2xs"
              style={{ width: `${Math.max(lowPct, 4)}%` }}
              onClick={() => onSelectRiskFilter(selectedRiskFilter === 'low' ? 'all' : 'low')}
            />
          </div>
        </div>

        {/* Legend */}
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500">
          <button
            onClick={() => onSelectRiskFilter(selectedRiskFilter === 'high' ? 'all' : 'high')}
            className={`flex items-center gap-1.5 hover:text-slate-900 cursor-pointer transition-colors px-2 py-1 rounded-lg ${
              selectedRiskFilter === 'high' ? 'font-bold text-rose-700 bg-rose-50 border border-rose-200/60' : 'hover:bg-slate-50'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-200" />
            Critical ({highPct}%)
          </button>
          <button
            onClick={() => onSelectRiskFilter(selectedRiskFilter === 'medium' ? 'all' : 'medium')}
            className={`flex items-center gap-1.5 hover:text-slate-900 cursor-pointer transition-colors px-2 py-1 rounded-lg ${
              selectedRiskFilter === 'medium' ? 'font-bold text-amber-700 bg-amber-50 border border-amber-200/60' : 'hover:bg-slate-50'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-200" />
            Warning ({mediumPct}%)
          </button>
          <button
            onClick={() => onSelectRiskFilter(selectedRiskFilter === 'low' ? 'all' : 'low')}
            className={`flex items-center gap-1.5 hover:text-slate-900 cursor-pointer transition-colors px-2 py-1 rounded-lg ${
              selectedRiskFilter === 'low' ? 'font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60' : 'hover:bg-slate-50'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200" />
            Healthy ({lowPct}%)
          </button>
        </div>
      </div>
    </section>
  );
};


