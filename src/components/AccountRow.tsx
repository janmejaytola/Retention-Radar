import React from 'react';
import { CustomerAccount } from '../types';
import { Sparkline } from './Sparkline';
import { ConfidenceBadge } from './ConfidenceBadge';
import { HealthTrendBadge } from './HealthTrendBadge';
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  Zap,
  Sliders,
  Send,
  AlertTriangle,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AccountRowProps {
  account: CustomerAccount;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenWhatIf: (account: CustomerAccount) => void;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onReanalyzeSingle: (account: CustomerAccount) => void;
  isAnalyzing: boolean;
  alertThreshold?: number;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (account: CustomerAccount) => void;
}

export const AccountRow: React.FC<AccountRowProps> = ({
  account,
  isExpanded,
  onToggleExpand,
  onOpenWhatIf,
  onOpenRetentionAction,
  onReanalyzeSingle,
  isAnalyzing,
  alertThreshold,
  isSelectedForCompare = false,
  onToggleCompare,
}) => {
  const isHighRisk = account.riskScore >= 65;
  const isMedRisk = account.riskScore >= 35 && account.riskScore < 65;

  const getRiskScoreColor = (score: number) => {
    if (score >= 65) return 'text-rose-600 font-extrabold font-heading text-lg';
    if (score >= 35) return 'text-amber-600 font-extrabold font-heading text-lg';
    return 'text-emerald-600 font-extrabold font-heading text-lg';
  };

  const getPlanBadge = (tier: string) => {
    switch (tier.toUpperCase()) {
      case 'ENTERPRISE':
      case 'SCALE':
        return 'bg-indigo-50/80 text-indigo-700 border-indigo-200/60';
      case 'GROWTH':
      case 'PRO':
        return 'bg-slate-100 text-slate-700 border-slate-200/80';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200/80';
    }
  };

  const getTrendDisplay = () => {
    if (account.usageTrend === 'declining') {
      return (
        <span className="text-rose-600 font-semibold inline-flex items-center gap-1">
          <span>↘</span> Declining
        </span>
      );
    }
    if (account.usageTrend === 'growing') {
      return (
        <span className="text-emerald-600 font-semibold inline-flex items-center gap-1">
          <span>↗</span> Growing
        </span>
      );
    }
    return (
      <span className="text-slate-400 font-medium inline-flex items-center gap-1">
        <span>→</span> Flat
      </span>
    );
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const rowBgClass = isExpanded
    ? isHighRisk
      ? 'bg-rose-50/40'
      : isMedRisk
      ? 'bg-amber-50/40'
      : 'bg-emerald-50/30'
    : isHighRisk
    ? 'bg-rose-50/20 hover:bg-rose-50/40'
    : 'hover:bg-slate-50/80';

  return (
    <>
      <tr
        id={`row-account-${account.id}`}
        onClick={onToggleExpand}
        className={`cursor-pointer transition-colors duration-150 border-b border-slate-100 ${rowBgClass}`}
      >
        {/* Compare Checkbox */}
        <td
          className="pl-4 pr-1 py-4 text-center w-8"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <input
            id={`chk-compare-${account.id}`}
            type="checkbox"
            checked={isSelectedForCompare}
            onChange={() => onToggleCompare?.(account)}
            title="Select to compare side-by-side (max 2 accounts)"
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 cursor-pointer"
          />
        </td>

        {/* Customer Name & MRR */}
        <td className="px-4 py-4 font-medium text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0 shadow-2xs">
              {getInitials(account.name)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <div className="font-bold text-slate-900 text-sm tracking-tight font-heading">
                  {account.name}
                </div>
                {alertThreshold && account.riskScore >= alertThreshold && (
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200/80 inline-flex items-center gap-1 shadow-2xs"
                    title={`Risk score ${account.riskScore} exceeds alert threshold (≥${alertThreshold})`}
                  >
                    <span>🚨</span>
                    <span>≥{alertThreshold} Alert</span>
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">
                {account.industry} • <span className="font-semibold text-slate-700">{formatCurrency(account.mrr)}</span>/mo
              </div>
            </div>
          </div>
        </td>

        {/* Plan Tier */}
        <td className="px-4 py-4">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-2xs ${getPlanBadge(account.planTier)}`}>
            {account.planTier}
          </span>
        </td>

        {/* Usage Trend */}
        <td className="px-4 py-4 text-center text-xs">
          {getTrendDisplay()}
          <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
            {account.activeSeats}/{account.totalSeats} seats
          </div>
        </td>

        {/* Tickets */}
        <td className="px-4 py-4 text-center text-xs font-semibold text-slate-700">
          <div className="text-sm font-bold text-slate-800">{account.supportTicketCount}</div>
          {account.urgentTickets > 0 && (
            <div className="text-[10px] text-rose-600 font-bold mt-0.5">
              {account.urgentTickets} urgent
            </div>
          )}
        </td>

        {/* Last Login */}
        <td className="px-4 py-4 text-xs text-slate-600">
          <div className="font-semibold text-slate-800">{account.lastLogin}</div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
            {account.contractRenewalDays}d renewal
          </div>
        </td>

        {/* 6-Week Sparkline Trend */}
        <td className="px-4 py-4 text-center">
          <Sparkline data={account.riskHistory} riskScore={account.riskScore} />
        </td>

        {/* Risk Score & Confidence Badge */}
        <td className="px-6 py-4 text-right font-bold text-base">
          <div className="flex items-center justify-end gap-2.5">
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <HealthTrendBadge
                  riskScore={account.riskScore}
                  riskHistory={account.riskHistory}
                  size="sm"
                />
                <span className={getRiskScoreColor(account.riskScore)}>
                  {account.riskScore}
                </span>
              </div>
              <ConfidenceBadge
                confidence={account.confidence}
                missingFields={account.missingFields}
                size="sm"
              />
            </div>
            <div className="text-slate-400 hover:text-slate-700 p-1 transition-transform">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-700" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </div>
          </div>
        </td>
      </tr>

      {/* Expanded AI Reasoning Block */}
      <AnimatePresence>
        {isExpanded && (
          <tr className={isHighRisk ? 'bg-rose-50/20' : isMedRisk ? 'bg-amber-50/20' : 'bg-emerald-50/15'}>
            <td colSpan={8} className="px-6 py-5 bg-white border-y border-slate-200">
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col md:flex-row gap-5 items-start">
                  {/* AI Reasoning Icon Badge */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs ${
                      isHighRisk
                        ? 'bg-rose-100 text-rose-600 border border-rose-200/60'
                        : isMedRisk
                        ? 'bg-amber-100 text-amber-600 border border-amber-200/60'
                        : 'bg-emerald-100 text-emerald-600 border border-emerald-200/60'
                    }`}
                  >
                    {isHighRisk ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                  </div>

                  {/* Text Reasoning & Actions */}
                  <div className="flex-1 space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-xs font-bold uppercase tracking-wider mb-1 ${
                              isHighRisk ? 'text-rose-800' : isMedRisk ? 'text-amber-800' : 'text-emerald-800'
                            }`}
                          >
                            Gemini AI Reasoning & Telemetry Analysis
                          </h4>
                          <ConfidenceBadge
                            confidence={account.confidence}
                            missingFields={account.missingFields}
                            size="md"
                          />
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {account.lastAnalyzedAt ? `Synced ${new Date(account.lastAnalyzedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Live Telemetry'}
                        </span>
                      </div>

                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed max-w-3xl font-medium">
                        "{account.explanation}"
                      </p>
                    </div>

                    {/* Friction Signals tags */}
                    {account.keyFactors && account.keyFactors.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                          Signals:
                        </span>
                        {account.keyFactors.map((factor, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-slate-100/90 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/80 shadow-2xs"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            {factor}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Recommended Action Badge & Playbook Actions */}
                    <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          RECOMMENDED ACTION:
                        </span>
                        <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200/80 shadow-2xs">
                          {account.recommendedAction}
                        </span>
                      </div>

                      {/* Interactive Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          id={`btn-action-email-${account.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenRetentionAction(account);
                          }}
                          className="px-3.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-xs hover:shadow-sm inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <Send className="w-3.5 h-3.5 text-slate-500" />
                          <span>Draft Email</span>
                        </button>

                        <button
                          id={`btn-action-whatif-${account.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWhatIf(account);
                          }}
                          className="px-3.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-xs hover:shadow-sm inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <Sliders className="w-3.5 h-3.5 text-slate-500" />
                          <span>What-If Simulator</span>
                        </button>

                        <button
                          id={`btn-reanalyze-${account.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onReanalyzeSingle(account);
                          }}
                          disabled={isAnalyzing}
                          className="px-3 py-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-bold hover:bg-indigo-50 rounded-xl transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                          <span>{isAnalyzing ? 'Calibrating...' : 'Recalibrate AI'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
};

