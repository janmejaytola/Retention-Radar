import React from 'react';
import { CustomerAccount } from '../types';
import { HealthTrendBadge } from './HealthTrendBadge';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Sparkline } from './Sparkline';
import {
  X,
  ArrowRightLeft,
  Send,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Clock,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface AccountComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountA: CustomerAccount | null;
  accountB: CustomerAccount | null;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onOpenWhatIf: (account: CustomerAccount) => void;
}

export const AccountComparisonModal: React.FC<AccountComparisonModalProps> = ({
  isOpen,
  onClose,
  accountA,
  accountB,
  onOpenRetentionAction,
  onOpenWhatIf,
}) => {
  if (!isOpen || !accountA || !accountB) return null;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 65) return 'text-red-600';
    if (score >= 35) return 'text-amber-500';
    return 'text-emerald-600';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Side-by-Side Account Signal Comparison
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 uppercase">
                  Comparative Telemetry
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Evaluating health indicators, usage momentum, support escalations, and renewal deadlines.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Headers for both accounts */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            {/* Account A Card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Account A
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-100 text-indigo-800">
                  {accountA.planTier}
                </span>
              </div>
              <h4 className="text-base font-extrabold text-slate-900 truncate">
                {accountA.name}
              </h4>
              <div className="text-xs text-slate-500">
                {accountA.industry} • <strong>{formatCurrency(accountA.mrr)}/mo</strong>
              </div>
            </div>

            {/* Account B Card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Account B
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-100 text-indigo-800">
                  {accountB.planTier}
                </span>
              </div>
              <h4 className="text-base font-extrabold text-slate-900 truncate">
                {accountB.name}
              </h4>
              <div className="text-xs text-slate-500">
                {accountB.industry} • <strong>{formatCurrency(accountB.mrr)}/mo</strong>
              </div>
            </div>
          </div>

          {/* Key Signals Comparative Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px]">
                  <th className="p-3.5 w-1/3">Signal Metric</th>
                  <th className="p-3.5 w-1/3 border-l border-slate-200">{accountA.name}</th>
                  <th className="p-3.5 w-1/3 border-l border-slate-200">{accountB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {/* 1. Risk Score & Trend */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Risk Score & Trend
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className={`text-base font-extrabold ${getRiskScoreColor(accountA.riskScore)}`}>
                        {accountA.riskScore}/100
                      </span>
                      <HealthTrendBadge
                        riskScore={accountA.riskScore}
                        riskHistory={accountA.riskHistory}
                        size="sm"
                      />
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className={`text-base font-extrabold ${getRiskScoreColor(accountB.riskScore)}`}>
                        {accountB.riskScore}/100
                      </span>
                      <HealthTrendBadge
                        riskScore={accountB.riskScore}
                        riskHistory={accountB.riskHistory}
                        size="sm"
                      />
                    </div>
                  </td>
                </tr>

                {/* 2. Usage Trend & Seat Utilization */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Usage Trend & Seats
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className={accountA.usageTrend === 'declining' ? 'text-red-600' : 'text-emerald-600'}>
                          {accountA.usageTrend.toUpperCase()} ({accountA.usageChangePercent > 0 ? '+' : ''}{accountA.usageChangePercent}%)
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {accountA.activeSeats} of {accountA.totalSeats} seats active ({Math.round((accountA.activeSeats / accountA.totalSeats) * 100)}%)
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className={accountB.usageTrend === 'declining' ? 'text-red-600' : 'text-emerald-600'}>
                          {accountB.usageTrend.toUpperCase()} ({accountB.usageChangePercent > 0 ? '+' : ''}{accountB.usageChangePercent}%)
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {accountB.activeSeats} of {accountB.totalSeats} seats active ({Math.round((accountB.activeSeats / accountB.totalSeats) * 100)}%)
                      </div>
                    </div>
                  </td>
                </tr>

                {/* 3. Support Tickets */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Support Tickets & Escalations
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <span>{accountA.supportTicketCount} total</span>
                      {accountA.urgentTickets > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">
                          {accountA.urgentTickets} urgent
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <span>{accountB.supportTicketCount} total</span>
                      {accountB.urgentTickets > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">
                          {accountB.urgentTickets} urgent
                        </span>
                      )}
                    </div>
                  </td>
                </tr>

                {/* 4. Last Login */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Last Admin / Team Login
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className={accountA.lastLoginDaysAgo >= 14 ? 'text-red-600 font-bold' : 'text-slate-700'}>
                      {accountA.lastLogin} ({accountA.lastLoginDaysAgo} days ago)
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className={accountB.lastLoginDaysAgo >= 14 ? 'text-red-600 font-bold' : 'text-slate-700'}>
                      {accountB.lastLogin} ({accountB.lastLoginDaysAgo} days ago)
                    </div>
                  </td>
                </tr>

                {/* 5. Renewal Date */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Contract Renewal Runway
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className={accountA.contractRenewalDays <= 45 ? 'text-red-600 font-bold' : 'text-slate-700'}>
                        {accountA.contractRenewalDays} days remaining
                      </span>
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className={accountB.contractRenewalDays <= 45 ? 'text-red-600 font-bold' : 'text-slate-700'}>
                        {accountB.contractRenewalDays} days remaining
                      </span>
                    </div>
                  </td>
                </tr>

                {/* 6. AI Diagnosis Explanation */}
                <tr className="hover:bg-slate-50/50">
                  <td className="p-3.5 text-slate-600 font-bold">
                    AI Warning Analysis
                  </td>
                  <td className="p-3.5 border-l border-slate-200 text-slate-600 italic text-[11px] leading-relaxed">
                    "{accountA.explanation}"
                  </td>
                  <td className="p-3.5 border-l border-slate-200 text-slate-600 italic text-[11px] leading-relaxed">
                    "{accountB.explanation}"
                  </td>
                </tr>

                {/* 7. Recommended Action */}
                <tr className="bg-slate-50/30">
                  <td className="p-3.5 text-slate-600 font-bold">
                    Recommended Action
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="p-2 rounded-lg bg-indigo-50/70 border border-indigo-100 text-indigo-900 font-semibold text-[11px]">
                      {accountA.recommendedAction}
                    </div>
                  </td>
                  <td className="p-3.5 border-l border-slate-200">
                    <div className="p-2 rounded-lg bg-indigo-50/70 border border-indigo-100 text-indigo-900 font-semibold text-[11px]">
                      {accountB.recommendedAction}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-700">Actions for {accountA.name}:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onClose();
                    onOpenRetentionAction(accountA);
                  }}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Draft Email</span>
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onOpenWhatIf(accountA);
                  }}
                  className="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3 h-3" />
                  <span>Simulate</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-700">Actions for {accountB.name}:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onClose();
                    onOpenRetentionAction(accountB);
                  }}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Draft Email</span>
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onOpenWhatIf(accountB);
                  }}
                  className="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3 h-3" />
                  <span>Simulate</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
