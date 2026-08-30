import React from 'react';
import { Search, RotateCcw, SlidersHorizontal, Download } from 'lucide-react';

interface AccountFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedPlan: string;
  onPlanChange: (plan: string) => void;
  selectedRisk: string;
  onRiskChange: (risk: string) => void;
  selectedTrend: string;
  onTrendChange: (trend: string) => void;
  totalFiltered: number;
  totalAll: number;
  onResetFilters: () => void;
  onResetMockData: () => void;
  onExportCSV: () => void;
}

export const AccountFilters: React.FC<AccountFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedPlan,
  onPlanChange,
  selectedRisk,
  onRiskChange,
  selectedTrend,
  onTrendChange,
  totalFiltered,
  totalAll,
  onResetFilters,
  onResetMockData,
  onExportCSV,
}) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPlan !== 'all' ||
    selectedRisk !== 'all' ||
    selectedTrend !== 'all';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-account-search"
            type="text"
            placeholder="Search accounts by name or industry..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200/80 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all placeholder:text-slate-400 text-slate-900 font-medium"
          />
        </div>

        {/* Dropdown filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Plan Tier Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
            <label htmlFor="select-plan-tier" className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Plan:</label>
            <select
              id="select-plan-tier"
              value={selectedPlan}
              onChange={(e) => onPlanChange(e.target.value)}
              className="text-xs bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Scale">Scale</option>
            </select>
          </div>

          {/* Risk Level Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
            <label htmlFor="select-risk-level" className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Risk:</label>
            <select
              id="select-risk-level"
              value={selectedRisk}
              onChange={(e) => onRiskChange(e.target.value)}
              className="text-xs bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">Critical / High (≥65)</option>
              <option value="medium">Moderate (35–64)</option>
              <option value="low">Healthy (&lt;35)</option>
            </select>
          </div>

          {/* Usage Trend Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/80 shadow-2xs">
            <label htmlFor="select-usage-trend" className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Trend:</label>
            <select
              id="select-usage-trend"
              value={selectedTrend}
              onChange={(e) => onTrendChange(e.target.value)}
              className="text-xs bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Trends</option>
              <option value="declining">Declining ↘</option>
              <option value="flat">Flat →</option>
              <option value="growing">Growing ↗</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              id="btn-reset-filters"
              onClick={onResetFilters}
              className="text-xs font-bold text-slate-700 hover:text-slate-900 px-3 py-2 rounded-xl border border-slate-300/80 hover:bg-slate-50 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              Clear
            </button>
          )}

          {/* Export to CSV */}
          <button
            id="btn-export-csv"
            onClick={onExportCSV}
            title="Export filtered accounts to CSV"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/80 hover:border-slate-300 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          {/* Reset dataset */}
          <button
            id="btn-reset-dataset"
            onClick={onResetMockData}
            title="Reset to default mock dataset"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-2 rounded-xl border border-slate-200/80 hover:bg-slate-50 transition-all cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Filter status row */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>
          Showing <strong className="text-slate-900 font-bold">{totalFiltered}</strong> of {totalAll} accounts
        </span>
        <span className="text-[11px] text-slate-400 font-medium">
          Click any table row to inspect Gemini AI reasoning & recommended actions
        </span>
      </div>
    </div>
  );
};

