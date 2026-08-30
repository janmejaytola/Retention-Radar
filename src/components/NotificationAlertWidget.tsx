import React, { useState } from 'react';
import {
  Bell,
  MessageSquare,
  Mail,
  ShieldAlert,
  Sliders,
  ExternalLink,
  ChevronRight,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { CustomerAccount } from '../types';

interface NotificationAlertWidgetProps {
  accounts: CustomerAccount[];
  threshold: number;
  onOpenSettings: () => void;
  onOpenFullModal: () => void;
}

export const NotificationAlertWidget: React.FC<NotificationAlertWidgetProps> = ({
  accounts,
  threshold,
  onOpenSettings,
  onOpenFullModal,
}) => {
  const [channel, setChannel] = useState<'slack' | 'email'>('slack');

  const triggeringAccounts = accounts.filter((a) => a.riskScore >= threshold);
  const featuredAccount = triggeringAccounts[0] || accounts[0];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 font-['Plus_Jakarta_Sans']">
                Automated Fleet Alert Preview
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Threshold: ≥{threshold}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Live simulation of webhook dispatches triggered when accounts cross your threshold
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Channel selector */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setChannel('slack')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                channel === 'slack' ? 'bg-white shadow-2xs text-slate-900 font-bold' : 'text-slate-500'
              }`}
            >
              <MessageSquare className="w-3 h-3" />
              <span>Slack</span>
            </button>
            <button
              onClick={() => setChannel('email')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                channel === 'email' ? 'bg-white shadow-2xs text-slate-900 font-bold' : 'text-slate-500'
              }`}
            >
              <Mail className="w-3 h-3" />
              <span>Email</span>
            </button>
          </div>

          <button
            onClick={onOpenSettings}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            title="Configure Risk Alert Threshold"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Slack / Email Preview Mini Box */}
      {channel === 'slack' ? (
        <div className="bg-[#1A1D21] text-slate-200 rounded-xl p-4 text-xs font-sans space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">#cs-retention-alerts</span>
              <span>•</span>
              <span className="text-slate-400">Retention Radar App</span>
            </div>
            <span className="text-slate-500 font-mono">Just now</span>
          </div>

          <div className="border-l-4 border-red-500 bg-[#222529] p-3 rounded-r-lg space-y-1.5">
            <div className="font-bold text-red-400 text-xs flex items-center gap-1.5">
              <span>🚨</span>
              <span>
                Retention Radar Alert: {featuredAccount?.name} risk jumped to {featuredAccount?.riskScore}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 line-clamp-2 italic">
              "{featuredAccount?.explanation}"
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 pt-1">
              <span>MRR: <strong className="text-white">{formatCurrency(featuredAccount?.mrr || 0)}/mo</strong></span>
              <span>Renewal: <strong className="text-red-300">{featuredAccount?.contractRenewalDays}d</strong></span>
              <span>Tickets: <strong className="text-amber-300">{featuredAccount?.urgentTickets} urgent</strong></span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-200/80 pb-1.5">
            <div>
              <strong className="text-slate-700">Subject:</strong>{' '}
              <span className="text-red-700 font-semibold">
                [URGENT] {featuredAccount?.name} risk surpassed threshold ({featuredAccount?.riskScore}/100)
              </span>
            </div>
            <span>Today</span>
          </div>
          <p className="text-slate-600 text-xs line-clamp-2">
            Automated monitoring detected {featuredAccount?.name} crossed alert threshold (≥{threshold}). Recommended retention action: <strong>{featuredAccount?.recommendedAction}</strong>
          </p>
        </div>
      )}

      {/* Footer link to expand full modal preview */}
      <div className="flex items-center justify-between text-xs pt-1">
        <span className="text-slate-500">
          <strong className="text-red-600 font-semibold">{triggeringAccounts.length} accounts</strong> currently exceed your ≥{threshold} threshold.
        </span>
        <button
          onClick={onOpenFullModal}
          className="font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 hover:underline cursor-pointer"
        >
          <span>Expand Interactive Alert Lab</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
