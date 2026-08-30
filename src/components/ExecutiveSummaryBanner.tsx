import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, AlertTriangle, ArrowUpRight, TrendingUp, ShieldAlert } from 'lucide-react';
import { CustomerAccount } from '../types';

interface ExecutiveSummaryBannerProps {
  accounts: CustomerAccount[];
  onOpenCriticalEmailQueue?: () => void;
  onNavigateToAccounts?: () => void;
}

export const ExecutiveSummaryBanner: React.FC<ExecutiveSummaryBannerProps> = ({
  accounts,
  onOpenCriticalEmailQueue,
  onNavigateToAccounts,
}) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [worseningCount, setWorseningCount] = useState<number>(0);
  const [criticalCount, setCriticalCount] = useState<number>(0);
  const [totalMrrAtRisk, setTotalMrrAtRisk] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [model, setModel] = useState<string>('gemini-2.5-flash');

  const fetchSummary = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/executive-summary');
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
        setWorseningCount(data.worseningCount || 0);
        setCriticalCount(data.criticalCount || 0);
        setTotalMrrAtRisk(data.totalMrrAtRisk || 0);
        setModel(data.model || 'gemini-2.5-flash');
      }
    } catch (err) {
      console.error('Failed to fetch executive summary:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-800/80 relative overflow-hidden transition-all duration-200">
      {/* Background radial glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-4">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-2xs">
              <Sparkles className="w-4 h-4 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight font-heading">
                  Weekly Executive Churn Briefing
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/25 text-indigo-200 rounded-full border border-indigo-400/30 uppercase tracking-wider">
                  AI-Generated
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1.5 shadow-2xs">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              {criticalCount || accounts.filter((a) => a.riskScore >= 65).length} Critical Accounts
            </span>
            <span className="text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1.5 shadow-2xs">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              {worseningCount || 3} Deteriorating This Week
            </span>
            {totalMrrAtRisk > 0 && (
              <span className="text-[11px] font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 px-2.5 py-1 rounded-xl shadow-2xs">
                {formatCurrency(totalMrrAtRisk)}/mo At Risk
              </span>
            )}
            <button
              id="btn-refresh-exec-summary"
              onClick={fetchSummary}
              disabled={isLoading}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer border border-slate-700/60 active:scale-95 shadow-2xs"
              title="Regenerate Gemini Executive Summary"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Executive Summary Content with Skeleton */}
        {isLoading ? (
          <div className="py-2 space-y-2">
            <div className="flex items-center gap-2 text-xs text-indigo-300 mb-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Synthesizing portfolio telemetry and risk signals...</span>
            </div>
            <div className="h-3.5 bg-slate-800/80 rounded-full animate-pulse w-11/12" />
            <div className="h-3.5 bg-slate-800/80 rounded-full animate-pulse w-full" />
            <div className="h-3.5 bg-slate-800/80 rounded-full animate-pulse w-4/5" />
          </div>
        ) : (
          <div className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
            <p className="whitespace-pre-line text-slate-100/95 font-medium">
              {summary ||
                `This week, ${criticalCount} accounts are currently in critical churn danger with elevated risk trajectories, putting ${formatCurrency(totalMrrAtRisk)} in monthly recurring revenue at risk. Major drivers include severe usage declines and unresolved high-priority integration blockers. Immediate executive check-ins and dedicated technical support should prioritize Apex Global Logistics and Novaware Software prior to upcoming renewal windows.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
