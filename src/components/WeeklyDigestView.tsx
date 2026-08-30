import React from 'react';
import { CustomerAccount, NavigationTab } from '../types';
import {
  FileText,
  AlertTriangle,
  Calendar,
  DollarSign,
  TrendingDown,
  Sparkles,
  Send,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Building,
  Users,
} from 'lucide-react';
import { Sparkline } from './Sparkline';
import { ConfidenceBadge } from './ConfidenceBadge';

interface WeeklyDigestViewProps {
  accounts: CustomerAccount[];
  onOpenBulkEmails: () => void;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onNavigateToAccounts?: () => void;
  onNavigateToTabAccounts?: () => void;
  onNavigateToTab?: (tab: NavigationTab) => void;
}

export const WeeklyDigestView: React.FC<WeeklyDigestViewProps> = ({
  accounts,
  onOpenBulkEmails,
  onOpenRetentionAction,
  onNavigateToAccounts,
  onNavigateToTabAccounts,
  onNavigateToTab,
}) => {
  const handleNavigateAccounts = () => {
    if (onNavigateToAccounts) {
      onNavigateToAccounts();
    } else if (onNavigateToTabAccounts) {
      onNavigateToTabAccounts();
    } else if (onNavigateToTab) {
      onNavigateToTab('accounts');
    }
  };

  const criticalAccounts = accounts.filter((a) => a.riskScore >= 65);
  const mediumAccounts = accounts.filter((a) => a.riskScore >= 35 && a.riskScore < 65);
  const lowAccounts = accounts.filter((a) => a.riskScore < 35);

  const totalMrr = accounts.reduce((acc, curr) => acc + curr.mrr, 0);
  const criticalMrr = criticalAccounts.reduce((acc, curr) => acc + curr.mrr, 0);
  const criticalPercent = totalMrr > 0 ? Math.round((criticalMrr / totalMrr) * 100) : 0;

  // Renewals in next 60 days
  const upcomingRenewals = [...accounts]
    .filter((a) => a.contractRenewalDays <= 60)
    .sort((a, b) => a.contractRenewalDays - b.contractRenewalDays);

  // Top 3 priority accounts
  const top3Priority = [...accounts]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getWeekRange = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  return (
    <div className="space-y-6">
      {/* Executive Digest Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold shrink-0 shadow-md">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200/80 shadow-2xs">
                  Weekly Executive Briefing
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {getWeekRange()}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 font-heading mt-1">
                Portfolio Retention & Churn Risk Digest
              </h2>
              <p className="text-xs text-slate-500 max-w-2xl font-medium mt-0.5">
                Automated synthesis of telemetry shifts, contract renewal deadlines, and priority CS interventions for executive leadership.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={onOpenBulkEmails}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs hover:shadow-sm inline-flex items-center gap-2 cursor-pointer active:scale-95 shadow-rose-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Draft Outreach Queue ({criticalAccounts.length})</span>
            </button>
          </div>
        </div>

        {/* Highlight Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-rose-50/70 via-rose-50/30 to-white border border-rose-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
              Critical Churn Accounts
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-3xl font-extrabold text-rose-900 font-heading">{criticalAccounts.length}</span>
              <span className="text-xs text-rose-600 font-bold">of {accounts.length} total</span>
            </div>
            <p className="text-xs text-rose-700/90 font-medium mt-1.5">
              <strong className="font-bold">{formatCurrency(criticalMrr)}/mo</strong> at risk ({criticalPercent}% of MRR)
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-amber-50/30 to-white border border-amber-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Upcoming Renewals (≤60d)
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-3xl font-extrabold text-amber-900 font-heading">{upcomingRenewals.length}</span>
              <span className="text-xs text-amber-600 font-bold">contracts expiring</span>
            </div>
            <p className="text-xs text-amber-700/90 font-medium mt-1.5">
              <strong className="font-bold">{upcomingRenewals.filter((a) => a.riskScore >= 65).length}</strong> critical accounts renewing soon
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-indigo-50/30 to-white border border-indigo-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              Average Risk Score
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-3xl font-extrabold text-indigo-900 font-heading">
                {Math.round(accounts.reduce((s, a) => s + a.riskScore, 0) / (accounts.length || 1))}
              </span>
              <span className="text-xs text-indigo-600 font-bold">/ 100 portfolio</span>
            </div>
            <p className="text-xs text-indigo-700/90 font-medium mt-1.5">
              Moderate overall risk posture across active client accounts
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-emerald-50/30 to-white border border-emerald-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Healthy & Expansion Ready
            </span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-3xl font-extrabold text-emerald-900 font-heading">{lowAccounts.length}</span>
              <span className="text-xs text-emerald-600 font-bold">promoter accounts</span>
            </div>
            <p className="text-xs text-emerald-700/90 font-medium mt-1.5">
              <strong className="font-bold">{formatCurrency(lowAccounts.reduce((s, a) => s + a.mrr, 0))}/mo</strong> stable revenue
            </p>
          </div>
        </div>
      </div>

      {/* Top 3 Priority Focus Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <span>Top 3 Priority Churn Intervention Accounts</span>
              <span className="text-[10px] font-extrabold bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-200/80 uppercase shadow-2xs">
                Action Required
              </span>
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Ranked by combined churn probability, MRR value impact, and renewal urgency.
            </p>
          </div>

          <button
            onClick={handleNavigateAccounts}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <span>View Full Table</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {top3Priority.map((acc, idx) => (
            <div
              key={acc.id}
              className="p-5 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/30 via-white to-rose-50/10 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-xs transition-all"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold text-rose-600 uppercase tracking-wider">
                      Priority #{idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 font-heading mt-0.5">{acc.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">
                      {acc.industry} • <strong className="text-slate-700">{formatCurrency(acc.mrr)}</strong>/mo
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-extrabold text-rose-600 font-heading">{acc.riskScore}</span>
                    <div className="text-[10px] text-slate-400 font-medium">Risk Score</div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-rose-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-700">6-Wk Trend:</span>
                    <Sparkline data={acc.riskHistory} riskScore={acc.riskScore} />
                  </div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    "{acc.explanation}"
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-rose-100">
                <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                  Target Retention Action:
                </div>
                <p className="text-xs text-slate-800 font-semibold leading-snug">
                  {acc.recommendedAction}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    Renewal in {acc.contractRenewalDays} days
                  </span>
                  <button
                    onClick={() => onOpenRetentionAction(acc)}
                    className="px-3 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5 text-slate-500" />
                    <span>Draft Email</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 60-Day Renewal Watchlist & Recommended Cadence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Renewal Timeline Watchlist */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <span>60-Day Renewal Watchlist</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Accounts approaching contract decisions in the immediate quarter.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
              {upcomingRenewals.length} accounts
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingRenewals.map((acc) => {
              const isHigh = acc.riskScore >= 65;
              const isMed = acc.riskScore >= 35 && acc.riskScore < 65;
              return (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-200/80 transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        isHigh ? 'bg-rose-500' : isMed ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    />
                    <div>
                      <div className="font-bold text-xs text-slate-900 font-heading">{acc.name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {acc.planTier} • <strong className="text-slate-700">{formatCurrency(acc.mrr)}</strong>/mo
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-700">
                      {acc.contractRenewalDays} days left
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border shadow-2xs ${
                        isHigh
                          ? 'bg-rose-100 text-rose-700 border-rose-200/80'
                          : isMed
                          ? 'bg-amber-100 text-amber-700 border-amber-200/80'
                          : 'bg-emerald-100 text-emerald-700 border-emerald-200/80'
                      }`}
                    >
                      Risk: {acc.riskScore}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Executive Playbook Checklist */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Recommended Weekly Action Cadence</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Key operational targets generated by Gemini Retention AI for this week.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-700">
            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-start gap-3 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold font-heading">
                  Triage Open High-Priority Integration Tickets
                </strong>
                <p className="text-slate-500 text-xs font-medium mt-0.5 leading-relaxed">
                  Apex Global Logistics and Novaware Software currently have 7 combined critical support blockers. Assign senior solutions engineering support within 24 hours.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-start gap-3 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold font-heading">
                  Schedule Executive Business Reviews for 60-Day Renewals
                </strong>
                <p className="text-slate-500 text-xs font-medium mt-0.5 leading-relaxed">
                  Engage OmniStack Financial and Vanguard Health Tech with tailored compliance and ROI presentations prior to contract decision windows.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 flex items-start gap-3 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 block font-bold font-heading">
                  Trigger Expansion Proposals for Saturated Accounts
                </strong>
                <p className="text-slate-500 text-xs font-medium mt-0.5 leading-relaxed">
                  Horizon Research Labs and QuantumFlow AI have achieved 100% seat utilization. Present Scale/Enterprise tier upgrades with volume discount incentive.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
