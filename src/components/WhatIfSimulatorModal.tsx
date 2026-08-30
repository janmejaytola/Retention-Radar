import React, { useState } from 'react';
import { CustomerAccount, UsageTrend, PlanTier } from '../types';
import { X, Sliders, Sparkles, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface WhatIfSimulatorModalProps {
  account: CustomerAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onApplySimulation: (id: string, updates: Partial<CustomerAccount>) => Promise<void>;
  isSimulating: boolean;
}

export const WhatIfSimulatorModal: React.FC<WhatIfSimulatorModalProps> = ({
  account,
  isOpen,
  onClose,
  onApplySimulation,
  isSimulating,
}) => {
  if (!isOpen || !account) return null;

  const [usageTrend, setUsageTrend] = useState<UsageTrend>(account.usageTrend);
  const [usageChangePercent, setUsageChangePercent] = useState<number>(account.usageChangePercent);
  const [supportTicketCount, setSupportTicketCount] = useState<number>(account.supportTicketCount);
  const [urgentTickets, setUrgentTickets] = useState<number>(account.urgentTickets);
  const [lastLoginDaysAgo, setLastLoginDaysAgo] = useState<number>(account.lastLoginDaysAgo);
  const [npsScore, setNpsScore] = useState<number>(account.npsScore ?? 7);

  const handleTrendSelect = (trend: UsageTrend) => {
    setUsageTrend(trend);
    if (trend === 'growing' && usageChangePercent <= 0) {
      setUsageChangePercent(20);
    } else if (trend === 'declining' && usageChangePercent >= 0) {
      setUsageChangePercent(-30);
    } else if (trend === 'flat') {
      setUsageChangePercent(0);
    }
  };

  const handleResetToCurrent = () => {
    setUsageTrend(account.usageTrend);
    setUsageChangePercent(account.usageChangePercent);
    setSupportTicketCount(account.supportTicketCount);
    setUrgentTickets(account.urgentTickets);
    setLastLoginDaysAgo(account.lastLoginDaysAgo);
    setNpsScore(account.npsScore ?? 7);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const lastLoginText =
      lastLoginDaysAgo === 0
        ? 'Today'
        : lastLoginDaysAgo === 1
        ? 'Yesterday'
        : `${lastLoginDaysAgo} days ago`;

    await onApplySimulation(account.id, {
      usageTrend,
      usageChangePercent,
      supportTicketCount,
      urgentTickets,
      lastLoginDaysAgo,
      lastLogin: lastLoginText,
      npsScore,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-slate-900 text-white">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-['Plus_Jakarta_Sans']">
                What-If Churn Simulator
              </h3>
              <p className="text-xs text-slate-500">
                Testing hypothesis for <strong className="text-slate-800">{account.name}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Current vs Simulated Risk Score Banner */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Current Risk Score
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-xl font-black text-slate-900 font-['Plus_Jakarta_Sans']">
                  {account.riskScore}
                </span>
                <span className="text-xs text-slate-400">/ 100</span>
              </div>
            </div>

            <ArrowRight className="w-4 h-4 text-slate-400" />

            <div className="text-right">
              <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider block">
                Gemini Re-Evaluation
              </span>
              <span className="text-xs font-medium text-slate-500">
                Will recalibrate with Gemini 2.5
              </span>
            </div>
          </div>

          {/* Usage Trend Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Simulated Usage Trend:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['declining', 'flat', 'growing'] as UsageTrend[]).map((trend) => (
                <button
                  type="button"
                  key={trend}
                  onClick={() => handleTrendSelect(trend)}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border capitalize transition-all ${
                    usageTrend === trend
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {trend}
                </button>
              ))}
            </div>
          </div>

          {/* Usage Change Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Usage Change Percentage:</span>
              <span className="font-bold text-slate-900">{usageChangePercent > 0 ? `+${usageChangePercent}` : usageChangePercent}%</span>
            </div>
            <input
              type="range"
              min="-80"
              max="80"
              step="5"
              value={usageChangePercent}
              onChange={(e) => setUsageChangePercent(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
            />
          </div>

          {/* Support Ticket Count & Urgent Escalations */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Total Support Tickets:
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={supportTicketCount}
                onChange={(e) => setSupportTicketCount(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 font-medium"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Urgent Escalations:
              </label>
              <input
                type="number"
                min="0"
                max={supportTicketCount}
                value={urgentTickets}
                onChange={(e) => setUrgentTickets(Math.max(0, Math.min(supportTicketCount, Number(e.target.value))))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 font-medium"
              />
            </div>
          </div>

          {/* Days Since Last Login */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Days Since Last Admin Login:</span>
              <span className="font-bold text-slate-900">
                {lastLoginDaysAgo === 0 ? 'Today (0d)' : `${lastLoginDaysAgo} days ago`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={lastLoginDaysAgo}
              onChange={(e) => setLastLoginDaysAgo(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
            />
          </div>

          {/* NPS Score */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Customer NPS Sentiment Score:</span>
              <span className="font-bold text-slate-900">{npsScore} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={npsScore}
              onChange={(e) => setNpsScore(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleResetToCurrent}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1.5 rounded-lg hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSimulating}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{isSimulating ? 'Simulating with Gemini...' : 'Recalculate Churn Risk'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
