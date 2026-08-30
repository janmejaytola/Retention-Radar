import React, { useState } from 'react';
import { CustomerAccount } from '../types';
import { HealthTrendBadge } from './HealthTrendBadge';
import {
  Layers,
  AlertTriangle,
  TrendingDown,
  Clock,
  UserX,
  Send,
  Sliders,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Zap,
} from 'lucide-react';

interface RootCauseClusteringProps {
  accounts: CustomerAccount[];
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onOpenWhatIf: (account: CustomerAccount) => void;
  onInspectAccount: (account: CustomerAccount) => void;
}

interface RiskCluster {
  id: string;
  title: string;
  category: string;
  icon: React.ReactNode;
  color: string;
  badgeColor: string;
  borderColor: string;
  bgColor: string;
  description: string;
  playbookName: string;
  accounts: CustomerAccount[];
  totalMrr: number;
}

export const RootCauseClustering: React.FC<RootCauseClusteringProps> = ({
  accounts,
  onOpenRetentionAction,
  onOpenWhatIf,
  onInspectAccount,
}) => {
  const [selectedClusterId, setSelectedClusterId] = useState<string>('all');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Classify accounts into distinct root cause clusters
  const supportBacklogAccounts = accounts.filter(
    (a) => a.urgentTickets >= 2 || (a.supportTicketCount >= 6 && a.riskScore >= 40)
  );

  const usageDeclineAccounts = accounts.filter(
    (a) => a.usageTrend === 'declining' || a.usageChangePercent <= -25
  );

  const renewalRiskAccounts = accounts.filter(
    (a) => a.contractRenewalDays <= 60 && a.riskScore >= 45
  );

  const inactivityAccounts = accounts.filter(
    (a) => a.lastLoginDaysAgo >= 14 && a.riskScore >= 40
  );

  const clusters: RiskCluster[] = [
    {
      id: 'support-backlog',
      title: 'Support Backlog & Escalations',
      category: 'Technical Health',
      icon: <AlertTriangle className="w-4 h-4 text-rose-600" />,
      color: 'text-rose-700',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200/80',
      borderColor: 'border-rose-200/80',
      bgColor: 'bg-gradient-to-br from-rose-50/40 via-white to-rose-50/20',
      description: 'Compounding unresolved urgent support tickets and technical blockers causing severe customer friction.',
      playbookName: 'Technical Triage & SLA Acceleration',
      accounts: supportBacklogAccounts,
      totalMrr: supportBacklogAccounts.reduce((sum, a) => sum + a.mrr, 0),
    },
    {
      id: 'usage-decline',
      title: 'Usage & Seat Contraction',
      category: 'Product Adoption',
      icon: <TrendingDown className="w-4 h-4 text-amber-600" />,
      color: 'text-amber-700',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200/80',
      borderColor: 'border-amber-200/80',
      bgColor: 'bg-gradient-to-br from-amber-50/40 via-white to-amber-50/20',
      description: 'Sharp quarter-over-quarter drops in active seats, workflow runs, and weekly engagement volume.',
      playbookName: 'Executive Re-engagement & Training',
      accounts: usageDeclineAccounts,
      totalMrr: usageDeclineAccounts.reduce((sum, a) => sum + a.mrr, 0),
    },
    {
      id: 'renewal-risk',
      title: 'Imminent Contract Renewal Vulnerability',
      category: 'Commercial & Renewal',
      icon: <Clock className="w-4 h-4 text-rose-600" />,
      color: 'text-rose-700',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200/80',
      borderColor: 'border-rose-200/80',
      bgColor: 'bg-gradient-to-br from-rose-50/30 via-white to-slate-50/30',
      description: 'Contracts renewing within 60 days while account health metrics remain fragile or unstable.',
      playbookName: 'Early Commercial Renewal Incentive',
      accounts: renewalRiskAccounts,
      totalMrr: renewalRiskAccounts.reduce((sum, a) => sum + a.mrr, 0),
    },
    {
      id: 'inactivity',
      title: 'Admin Inactivity & Champion Stall',
      category: 'Executive Alignment',
      icon: <UserX className="w-4 h-4 text-indigo-600" />,
      color: 'text-indigo-700',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200/80',
      borderColor: 'border-indigo-200/80',
      bgColor: 'bg-gradient-to-br from-indigo-50/40 via-white to-indigo-50/20',
      description: 'Over 14 days without executive or admin logins, indicating potential champion turnover or tool abandonment.',
      playbookName: 'Executive Sponsor Business Review (EBR)',
      accounts: inactivityAccounts,
      totalMrr: inactivityAccounts.reduce((sum, a) => sum + a.mrr, 0),
    },
  ];

  const displayedClusters =
    selectedClusterId === 'all'
      ? clusters
      : clusters.filter((c) => c.id === selectedClusterId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shadow-2xs">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Root Cause Risk Clustering
              </h3>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 uppercase tracking-wider shadow-2xs">
                Driver Segmentation
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Accounts grouped by primary churn catalyst to surface systemic portfolio risk patterns
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            onClick={() => setSelectedClusterId('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer active:scale-95 ${
              selectedClusterId === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            All Clusters ({clusters.length})
          </button>
          {clusters.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClusterId(c.id)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                selectedClusterId === c.id
                  ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              <span>{c.title.split(' ')[0]}</span>
              <span className="text-[10px] opacity-80 font-mono">({c.accounts.length})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cluster Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedClusters.map((cluster) => (
          <div
            key={cluster.id}
            className={`rounded-2xl border ${cluster.borderColor} ${cluster.bgColor} p-5 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-xs transition-all`}
          >
            {/* Cluster Header */}
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white shadow-2xs border border-slate-200/80">
                    {cluster.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 font-heading leading-tight">
                      {cluster.title}
                    </h4>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      {cluster.category}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border shadow-2xs ${cluster.badgeColor}`}>
                    {cluster.accounts.length} Accounts
                  </span>
                  <div className="text-xs font-bold text-slate-700 mt-1 font-heading">
                    {formatCurrency(cluster.totalMrr)}/mo
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {cluster.description}
              </p>
            </div>

            {/* Target Accounts in Cluster */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Vulnerable Accounts:</span>
                <span>Risk / Trend</span>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {cluster.accounts.map((account) => (
                  <div
                    key={account.id}
                    className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-indigo-300 hover:shadow-xs transition-all flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 truncate font-heading">
                          {account.name}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          ({formatCurrency(account.mrr)}/mo)
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                        {cluster.id === 'support-backlog' && `${account.urgentTickets} urgent / ${account.supportTicketCount} tickets`}
                        {cluster.id === 'usage-decline' && `Usage ${account.usageChangePercent}% (${account.activeSeats}/${account.totalSeats} seats)`}
                        {cluster.id === 'renewal-risk' && `Renewal in ${account.contractRenewalDays} days`}
                        {cluster.id === 'inactivity' && `Last login ${account.lastLogin}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <HealthTrendBadge
                        riskScore={account.riskScore}
                        riskHistory={account.riskHistory}
                        size="sm"
                      />
                      <span className={`text-xs font-extrabold font-heading ${account.riskScore >= 65 ? 'text-rose-600' : 'text-amber-600'}`}>
                        {account.riskScore}
                      </span>
                      <button
                        onClick={() => onOpenRetentionAction(account)}
                        title="Draft Retention Email"
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer transition-all active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Target Playbook */}
            <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[11px]">Recommended Playbook: <strong className="text-slate-800 font-bold">{cluster.playbookName}</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
