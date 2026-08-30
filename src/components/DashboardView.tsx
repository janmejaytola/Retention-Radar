import React from 'react';
import { CustomerAccount, NavigationTab } from '../types';
import { StatsOverview } from './StatsOverview';
import { RiskDistributionChart } from './RiskDistributionChart';
import { AskRadarAssistant } from './AskRadarAssistant';
import { HealthTrendBadge } from './HealthTrendBadge';
import { ExecutiveSummaryBanner } from './ExecutiveSummaryBanner';
import { NotificationAlertWidget } from './NotificationAlertWidget';
import { RootCauseClustering } from './RootCauseClustering';
import {
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Sparkles,
  ShieldAlert,
  Send,
  Sliders,
  Radio,
  BookOpen,
  Calendar,
  Layers,
  ChevronRight,
  Zap,
  Mail,
  Bell,
} from 'lucide-react';

interface DashboardViewProps {
  accounts: CustomerAccount[];
  selectedRiskFilter: string;
  onSelectRiskFilter: (risk: string) => void;
  distributionRangeFilter: string | null;
  onSelectDistributionRange: (range: string | null) => void;
  onNavigateToTab: (tab: NavigationTab) => void;
  onOpenWhatIf: (account: CustomerAccount) => void;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onInspectAccountInTable: (account: CustomerAccount) => void;
  onOpenBulkEmails: () => void;
  alertThreshold: number;
  onOpenThresholdSettings: () => void;
  onOpenAlertPreview: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  accounts,
  selectedRiskFilter,
  onSelectRiskFilter,
  distributionRangeFilter,
  onSelectDistributionRange,
  onNavigateToTab,
  onOpenWhatIf,
  onOpenRetentionAction,
  onInspectAccountInTable,
  onOpenBulkEmails,
  alertThreshold,
  onOpenThresholdSettings,
  onOpenAlertPreview,
}) => {
  // Sort accounts by risk score descending
  const sortedAccounts = [...accounts].sort((a, b) => b.riskScore - a.riskScore);
  const criticalAccounts = sortedAccounts.filter((a) => a.riskScore >= 65);
  const topCriticalAccounts = criticalAccounts.slice(0, 4);
  const totalHighRiskMrr = criticalAccounts.reduce((sum, a) => sum + a.mrr, 0);

  // Accounts exceeding the configured alert threshold
  const thresholdExceededAccounts = sortedAccounts.filter((a) => a.riskScore >= alertThreshold);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getPlanBadge = (tier: string) => {
    switch (tier.toUpperCase()) {
      case 'ENTERPRISE':
      case 'SCALE':
        return 'bg-indigo-50 text-indigo-700 border border-indigo-100';
      case 'GROWTH':
      case 'PRO':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. AI-Generated Executive Summary Briefing */}
      <ExecutiveSummaryBanner
        accounts={accounts}
        onOpenCriticalEmailQueue={onOpenBulkEmails}
        onNavigateToAccounts={() => onNavigateToTab('accounts')}
      />

      {/* Top Banner: Executive Health Briefing & Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3 h-3 text-indigo-400 animate-pulse" />
              Executive Churn Telemetry
            </span>
            <button
              onClick={onOpenThresholdSettings}
              className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold hover:bg-amber-500/30 transition-colors flex items-center gap-1 cursor-pointer"
              title="Configure automated risk score alerts"
            >
              <Bell className="w-3 h-3 text-amber-400" />
              <span>Alert Threshold: ≥{alertThreshold} ({thresholdExceededAccounts.length} flagged)</span>
            </button>
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white font-['Plus_Jakarta_Sans']">
            Portfolio Health & Immediate Intervention Overview
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Gemini has detected <strong className="text-red-400 font-semibold">{criticalAccounts.length} accounts</strong> with acute retention vulnerability representing <strong className="text-amber-300 font-semibold">{formatCurrency(totalHighRiskMrr * 12)}</strong> in annualized contract revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-draft-critical-emails-top"
            onClick={onOpenBulkEmails}
            className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Draft Emails for Critical ({criticalAccounts.length})</span>
          </button>
          <button
            onClick={onOpenThresholdSettings}
            className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 inline-flex items-center gap-1.5 cursor-pointer"
            title="Configure Alert Threshold Settings"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Alert Settings</span>
          </button>
          <button
            onClick={() => onNavigateToTab('telemetry')}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Telemetry Trends</span>
          </button>
          <button
            onClick={() => onNavigateToTab('playbooks')}
            className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>View Playbooks</span>
          </button>
        </div>
      </div>

      {/* Natural Language Query Copilot Assistant */}
      <AskRadarAssistant
        accounts={accounts}
        onAccountSelect={(accId) => {
          const acc = accounts.find((a) => a.id === accId);
          if (acc) onInspectAccountInTable(acc);
        }}
      />

      {/* 1. Core Metric Cards & Continuous Risk Distribution Bar */}
      <StatsOverview
        accounts={accounts}
        selectedRiskFilter={selectedRiskFilter}
        onSelectRiskFilter={onSelectRiskFilter}
      />

      {/* 2. Tier Breakdown Cohort Grid */}
      <RiskDistributionChart
        accounts={accounts}
        activeRange={distributionRangeFilter}
        onSelectRange={onSelectDistributionRange}
      />

      {/* 3. Root Cause Risk Clustering Section */}
      <RootCauseClustering
        accounts={accounts}
        onOpenRetentionAction={onOpenRetentionAction}
        onOpenWhatIf={onOpenWhatIf}
        onInspectAccount={onInspectAccountInTable}
      />

      {/* 4. Automated Alert Preview & Simulation Panel */}
      <NotificationAlertWidget
        accounts={accounts}
        threshold={alertThreshold}
        onOpenSettings={onOpenThresholdSettings}
        onOpenFullModal={onOpenAlertPreview}
      />

      {/* 5. Executive Action Hub: Critical Accounts Requiring Immediate Playbook Action */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: High-Risk Action Queue */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-4 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-red-100 text-red-700">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-['Plus_Jakarta_Sans']">
                    Immediate Churn Danger Queue (Top Priority)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Accounts exceeding Risk Threshold ≥ 65 with approaching renewals
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-draft-critical-emails-table"
                  onClick={onOpenBulkEmails}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-bold transition-all shadow-2xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Draft All Critical Emails</span>
                </button>
                <button
                  onClick={() => onNavigateToTab('accounts')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>View All ({accounts.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* List of top at-risk accounts */}
            <div className="space-y-3">
              {topCriticalAccounts.map((account) => (
                <div
                  key={account.id}
                  className="p-3.5 rounded-xl border border-red-200/70 bg-red-50/20 hover:bg-red-50/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {account.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getPlanBadge(account.planTier)}`}>
                        {account.planTier}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {formatCurrency(account.mrr)}/mo
                      </span>
                      {account.riskScore >= alertThreshold && (
                        <span
                          className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-200 inline-flex items-center gap-0.5"
                          title={`Risk score ${account.riskScore} exceeds alert threshold (≥${alertThreshold})`}
                        >
                          🚨 Threshold Flag
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-1 italic">
                      "{account.explanation}"
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-0.5">
                      <span className="text-red-700 font-semibold">
                        ⏳ Renewal in {account.contractRenewalDays}d
                      </span>
                      <span>•</span>
                      <span>{account.lastLogin} login</span>
                      <span>•</span>
                      <span className="text-red-600 font-medium">
                        {account.urgentTickets} urgent tickets
                      </span>
                    </div>
                  </div>

                  {/* Actions & Score */}
                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1.5">
                        <HealthTrendBadge
                          riskScore={account.riskScore}
                          riskHistory={account.riskHistory}
                          size="sm"
                        />
                        <div className="text-lg font-extrabold text-red-600 leading-none">
                          {account.riskScore}
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">
                        Risk Score
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onOpenRetentionAction(account)}
                        title="Execute pre-drafted retention playbook email"
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Playbook</span>
                      </button>

                      <button
                        onClick={() => onInspectAccountInTable(account)}
                        title="Inspect full telemetry & signals in table"
                        className="px-2 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1 text-slate-600 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Proactive playbooks prevent up to 68% of identified contract downgrades.
            </span>
            <button
              onClick={() => onNavigateToTab('playbooks')}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Browse All Playbooks →
            </button>
          </div>
        </div>

        {/* Right Col: AI Fleet Synthesis & Quick Actions */}
        <div className="space-y-4 flex flex-col">
          {/* AI Fleet Synthesis Card */}
          <div className="bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 rounded-xl border border-indigo-100 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Gemini Multi-Signal Analysis
              </h3>
            </div>

            <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
              <p>
                <strong className="text-indigo-950">Primary Fleet Risk Factor:</strong> 60% of high-risk score increases in the past 30 days correlate with <em>dormant executive champions</em> and <em>unresolved API tickets</em>.
              </p>
              <p>
                <strong className="text-indigo-950">Renewal Window Velocity:</strong> 4 enterprise clients enter their 60-day renewal cycle this month with declining usage trends.
              </p>
            </div>

            <div className="pt-2 border-t border-indigo-100/80 flex items-center justify-between text-[11px]">
              <span className="text-indigo-700 font-medium">Calibrated across 15 accounts</span>
              <span className="font-semibold text-slate-500">Model: 2.5 Flash</span>
            </div>
          </div>

          {/* Quick Nav Shortcut Cards */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 flex-1 flex flex-col justify-between">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Retention Operations
            </h4>

            <div className="space-y-2">
              <div
                onClick={() => onNavigateToTab('accounts')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-md bg-slate-100 text-slate-700">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Accounts Master Table</div>
                    <div className="text-[11px] text-slate-400">Search, compare side-by-side & inspect signals</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div
                onClick={() => onNavigateToTab('telemetry')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-md bg-slate-100 text-slate-700">
                    <Radio className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Risk Telemetry Trends</div>
                    <div className="text-[11px] text-slate-400">Historical weekly scores for top 5 at-risk accounts</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div
                onClick={() => onNavigateToTab('digest')}
                className="p-2.5 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-md bg-slate-100 text-slate-700">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Weekly Executive Digest</div>
                    <div className="text-[11px] text-slate-400">Portfolio summary, renewals & top priorities</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
