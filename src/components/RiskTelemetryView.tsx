import React, { useState } from 'react';
import { CustomerAccount, NavigationTab } from '../types';
import { TOP_RISK_TELEMETRY_HISTORIES } from '../telemetryData';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Area,
  AreaChart,
} from 'recharts';
import {
  Radio,
  TrendingUp,
  AlertTriangle,
  Send,
  Sliders,
  Sparkles,
  Info,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle2,
  Users,
  Activity,
  Ticket,
} from 'lucide-react';

interface RiskTelemetryViewProps {
  accounts: CustomerAccount[];
  onOpenWhatIf: (account: CustomerAccount) => void;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onInspectAccountInTable: (account: CustomerAccount) => void;
  onNavigateToTab: (tab: NavigationTab) => void;
}

type TelemetryMetric = 'riskScore' | 'activeSeats' | 'loginsPerWeek' | 'supportTickets' | 'eventVolume';

export const RiskTelemetryView: React.FC<RiskTelemetryViewProps> = ({
  accounts,
  onOpenWhatIf,
  onOpenRetentionAction,
  onInspectAccountInTable,
  onNavigateToTab,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<TelemetryMetric>('riskScore');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all'); // 'all' or specific accountId
  const [hoveredWeek, setHoveredWeek] = useState<string | null>(null);

  // Colors for each top 5 account
  const accountColors: Record<string, { stroke: string; fill: string; badge: string; text: string }> = {
    'cust-101': { stroke: '#e11d48', fill: '#fff1f2', badge: 'bg-rose-100 text-rose-700 border-rose-200/80', text: 'text-rose-600' }, // Apex
    'cust-102': { stroke: '#f97316', fill: '#fff7ed', badge: 'bg-orange-100 text-orange-700 border-orange-200/80', text: 'text-orange-600' }, // Novaware
    'cust-103': { stroke: '#eab308', fill: '#fefce8', badge: 'bg-amber-100 text-amber-800 border-amber-200/80', text: 'text-amber-600' }, // OmniStack
    'cust-104': { stroke: '#8b5cf6', fill: '#f5f3ff', badge: 'bg-purple-100 text-purple-700 border-purple-200/80', text: 'text-purple-600' }, // Vanguard
    'cust-105': { stroke: '#0284c7', fill: '#f0f9ff', badge: 'bg-sky-100 text-sky-700 border-sky-200/80', text: 'text-sky-600' }, // BlueWave
  };

  // Build combined chart data across the 8 weeks
  const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  const chartData = weeks.map((w, index) => {
    const item: Record<string, any> = {
      week: w,
      date: TOP_RISK_TELEMETRY_HISTORIES[0].dataPoints[index]?.date || w,
    };

    TOP_RISK_TELEMETRY_HISTORIES.forEach((history) => {
      const point = history.dataPoints[index];
      if (point) {
        item[history.accountId] = point[selectedMetric];
        item[`${history.accountId}_annotation`] = point.annotation;
      }
    });

    return item;
  });

  const getMetricLabel = (metric: TelemetryMetric) => {
    switch (metric) {
      case 'riskScore':
        return 'Risk Score (0–100)';
      case 'activeSeats':
        return 'Active User Seats';
      case 'loginsPerWeek':
        return 'Weekly Total Logins';
      case 'supportTickets':
        return 'Open Support Tickets';
      case 'eventVolume':
        return 'Weekly Event / API Calls';
    }
  };

  const getMetricUnit = (metric: TelemetryMetric, val: number) => {
    if (metric === 'riskScore') return `${val} / 100`;
    if (metric === 'eventVolume') return `${val.toLocaleString()} events`;
    if (metric === 'activeSeats') return `${val} seats`;
    if (metric === 'loginsPerWeek') return `${val} logins/wk`;
    if (metric === 'supportTickets') return `${val} tickets`;
    return `${val}`;
  };

  // Find the selected account object from full accounts array if isolated
  const activeAccount = accounts.find((a) => a.id === selectedAccountId);
  const activeHistory = TOP_RISK_TELEMETRY_HISTORIES.find((h) => h.accountId === selectedAccountId);

  return (
    <div className="space-y-6">
      {/* Header telemetry brief */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 shadow-2xs">
                <Radio className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Multi-Signal Risk Telemetry & Historical Trends
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Tracking longitudinal risk score trajectory and early friction signals across the <strong>Top 5 Highest-Risk Accounts</strong> over 8 weeks.
            </p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setSelectedMetric('riskScore')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'riskScore'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Risk Score
            </button>
            <button
              onClick={() => setSelectedMetric('activeSeats')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'activeSeats'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Seats
            </button>
            <button
              onClick={() => setSelectedMetric('loginsPerWeek')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'loginsPerWeek'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Logins / Wk
            </button>
            <button
              onClick={() => setSelectedMetric('supportTickets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'supportTickets'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tickets
            </button>
            <button
              onClick={() => setSelectedMetric('eventVolume')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'eventVolume'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              API Volume
            </button>
          </div>
        </div>

        {/* Account Filter Pills */}
        <div className="pt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            Focus Account:
          </span>
          <button
            onClick={() => setSelectedAccountId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
              selectedAccountId === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            All Top 5 Cohort (Comparative)
          </button>

          {TOP_RISK_TELEMETRY_HISTORIES.map((h) => {
            const isSelected = selectedAccountId === h.accountId;
            const style = accountColors[h.accountId];
            return (
              <button
                key={h.accountId}
                onClick={() => setSelectedAccountId(isSelected ? 'all' : h.accountId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                  isSelected
                    ? `${style.badge} ring-2 ring-indigo-300 font-extrabold shadow-xs`
                    : 'bg-white text-slate-700 border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: style.stroke }}
                />
                <span>{h.accountName}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  ({h.currentRiskScore} pts)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
              <span>{getMetricLabel(selectedMetric)} Trendline</span>
              <span className="text-xs font-semibold text-slate-400">
                (Past 8 Weeks • July 07 – Aug 25)
              </span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Hover over points to inspect weekly metric calibrations and logged event triggers.
            </p>
          </div>

          {selectedMetric === 'riskScore' && (
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-rose-600 font-bold">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Critical Zone (≥65)
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Safe Zone (&lt;35)
              </span>
            </div>
          )}
        </div>

        {/* Recharts Container */}
        <div className="h-[340px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 15, right: 25, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                domain={selectedMetric === 'riskScore' ? [0, 100] : ['auto', 'auto']}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || !payload.length) return null;
                  return (
                    <div className="bg-slate-900 text-white rounded-lg p-3 shadow-xl border border-slate-800 text-xs min-w-[200px] space-y-1.5">
                      <div className="font-bold text-slate-200 border-b border-slate-800 pb-1 flex items-center justify-between">
                        <span>{label} (Week {payload[0]?.payload?.week})</span>
                        <span className="text-[10px] text-slate-400 font-mono">{getMetricLabel(selectedMetric)}</span>
                      </div>
                      {payload.map((entry) => {
                        const history = TOP_RISK_TELEMETRY_HISTORIES.find(
                          (h) => h.accountId === entry.dataKey
                        );
                        if (!history) return null;
                        const annotation = entry.payload[`${history.accountId}_annotation`];
                        return (
                          <div key={history.accountId} className="space-y-0.5">
                            <div className="flex items-center justify-between gap-4">
                              <span className="flex items-center gap-1.5">
                                <span
                                  className="w-2 h-2 rounded-full inline-block"
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="font-medium">{history.accountName}:</span>
                              </span>
                              <span className="font-bold text-white font-mono">
                                {getMetricUnit(selectedMetric, entry.value as number)}
                              </span>
                            </div>
                            {annotation && (
                              <div className="text-[10px] text-amber-300 italic pl-3.5 flex items-center gap-1">
                                <span>⚡</span> {annotation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                }}
              />
              <Legend
                formatter={(value) => {
                  const h = TOP_RISK_TELEMETRY_HISTORIES.find((item) => item.accountId === value);
                  return <span className="text-xs font-semibold text-slate-700">{h?.accountName || value}</span>;
                }}
              />

              {/* Render Lines */}
              {TOP_RISK_TELEMETRY_HISTORIES.map((h) => {
                const isSelected = selectedAccountId === 'all' || selectedAccountId === h.accountId;
                if (!isSelected && selectedAccountId !== 'all') return null;

                const color = accountColors[h.accountId].stroke;
                return (
                  <Line
                    key={h.accountId}
                    type="monotone"
                    dataKey={h.accountId}
                    name={h.accountId}
                    stroke={color}
                    strokeWidth={isSelected && selectedAccountId !== 'all' ? 3.5 : 2.5}
                    dot={{ r: 4, strokeWidth: 1.5, fill: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 2 }}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Account Deep-Dive Grid: Top 5 Historical Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOP_RISK_TELEMETRY_HISTORIES.map((history) => {
          const matchingAccount = accounts.find((a) => a.id === history.accountId);
          const firstPoint = history.dataPoints[0];
          const latestPoint = history.dataPoints[history.dataPoints.length - 1];
          const riskDelta = latestPoint.riskScore - firstPoint.riskScore;
          const seatDelta = latestPoint.activeSeats - firstPoint.activeSeats;
          const style = accountColors[history.accountId];

          return (
            <div
              key={history.accountId}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                selectedAccountId === history.accountId
                  ? 'border-indigo-500 ring-2 ring-indigo-200 shadow-sm'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 font-heading">
                      {history.accountName}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {history.planTier} Plan
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`text-lg font-extrabold font-heading ${style.text}`}>
                      {history.currentRiskScore}
                    </span>
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">
                      Risk Score
                    </span>
                  </div>
                </div>

                {/* 8-Week Deltas */}
                <div className="grid grid-cols-2 gap-2.5 my-3.5">
                  <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      8-Wk Risk Surge
                    </span>
                    <span className="text-xs font-bold text-rose-600 flex items-center gap-0.5 mt-0.5 font-heading">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +{riskDelta} pts ({firstPoint.riskScore} → {latestPoint.riskScore})
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Seat Contraction
                    </span>
                    <span className="text-xs font-bold text-rose-600 flex items-center gap-0.5 mt-0.5 font-heading">
                      <span>↘</span> {seatDelta} seats ({firstPoint.activeSeats} → {latestPoint.activeSeats})
                    </span>
                  </div>
                </div>

                {/* Logged Inflection Points / Telemetry Events */}
                <div className="space-y-2 mb-4">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Key Historical Friction Triggers:
                  </span>
                  {history.dataPoints
                    .filter((p) => p.annotation)
                    .map((p, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-slate-700 bg-slate-50/90 p-2 rounded-xl border border-slate-200/70 flex items-start gap-2 font-medium"
                      >
                        <span className="text-amber-500 font-bold text-[11px] shrink-0">
                          {p.week}:
                        </span>
                        <span className="leading-snug">{p.annotation}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Action Buttons */}
              {matchingAccount && (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenRetentionAction(matchingAccount)}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Launch Playbook</span>
                  </button>

                  <button
                    onClick={() => onOpenWhatIf(matchingAccount)}
                    className="p-2 bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs cursor-pointer active:scale-95 transition-all"
                    title="Run What-If Hypothesis"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onInspectAccountInTable(matchingAccount)}
                    className="p-2 bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs cursor-pointer active:scale-95 transition-all"
                    title="View in Accounts Table"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
