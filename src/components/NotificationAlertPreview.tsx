import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Mail,
  AlertTriangle,
  Send,
  ExternalLink,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Settings,
} from 'lucide-react';
import { CustomerAccount } from '../types';
import { safeCopyTextToClipboard } from '../utils/clipboard';

interface NotificationAlertPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: CustomerAccount[];
  threshold: number;
  onOpenSettings?: () => void;
}

export const NotificationAlertPreview: React.FC<NotificationAlertPreviewProps> = ({
  isOpen,
  onClose,
  accounts,
  threshold,
  onOpenSettings,
}) => {
  const [activeChannel, setActiveChannel] = useState<'slack' | 'email'>('slack');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    accounts.find((a) => a.riskScore >= threshold)?.id || accounts[0]?.id || ''
  );
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const targetAccount =
    accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleCopyAlert = async () => {
    const text = `🚨 Retention Radar Alert: ${targetAccount?.name} risk jumped to ${targetAccount?.riskScore} (Threshold: ≥${threshold}). MRR: ${formatCurrency(targetAccount?.mrr || 0)}/mo | Renewal: ${targetAccount?.contractRenewalDays}d. Recommended Action: ${targetAccount?.recommendedAction}`;
    await safeCopyTextToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Simulated Live Alert Notification Preview
                </h3>
                <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full uppercase">
                  Mockup
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Visual mockup of automated fleet alerts dispatched when risk exceeds threshold (≥{threshold}).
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

        {/* Controls Bar */}
        <div className="px-6 py-3 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600">Account Target:</span>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-indigo-500 cursor-pointer"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (Risk: {a.riskScore})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center bg-white p-1 rounded-lg border border-slate-300 gap-1">
            <button
              onClick={() => setActiveChannel('slack')}
              className={`px-3 py-1 rounded-md font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeChannel === 'slack'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Slack Webhook</span>
            </button>
            <button
              onClick={() => setActiveChannel('email')}
              className={`px-3 py-1 rounded-md font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeChannel === 'email'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Digest</span>
            </button>
          </div>
        </div>

        {/* Preview Container */}
        <div className="p-6 overflow-y-auto bg-slate-50/50 flex-1 space-y-4">
          {activeChannel === 'slack' ? (
            /* Slack Message Mockup */
            <div className="bg-[#1A1D21] text-slate-100 rounded-xl p-5 shadow-lg border border-slate-800 font-sans space-y-3.5">
              {/* Slack Bot Header */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0 font-bold text-sm shadow-xs">
                  RR
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">Retention Radar Bot</span>
                    <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono uppercase">
                      APP
                    </span>
                    <span className="text-xs text-slate-400">Today at 9:42 AM</span>
                  </div>

                  {/* Slack Alert Content Box */}
                  <div className="mt-2.5 border-l-4 border-red-500 bg-[#222529] p-4 rounded-r-lg space-y-3">
                    <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                      <span>🚨</span>
                      <span>
                        Retention Radar Alert: {targetAccount?.name} risk jumped to {targetAccount?.riskScore}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{targetAccount?.explanation}"
                    </p>

                    {/* Slack Field Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-700/60">
                      <div>
                        <span className="text-slate-400 text-[11px] block">Monthly Revenue (MRR):</span>
                        <strong className="text-white font-semibold">
                          {formatCurrency(targetAccount?.mrr || 0)}/mo
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Renewal Decision Window:</span>
                        <strong className="text-red-400 font-semibold">
                          {targetAccount?.contractRenewalDays} days remaining
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Telemetry Signals:</span>
                        <span className="text-slate-200 font-medium">
                          {targetAccount?.usageTrend} usage ({targetAccount?.usageChangePercent}%), {targetAccount?.urgentTickets} urgent tickets
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[11px] block">Last Admin Active:</span>
                        <span className="text-slate-200 font-medium">{targetAccount?.lastLogin}</span>
                      </div>
                    </div>

                    {/* Recommended Action */}
                    <div className="bg-[#2B2D31] p-2.5 rounded-md border border-slate-700 text-xs">
                      <span className="text-indigo-300 font-bold uppercase text-[10px] block">
                        Recommended Playbook Action:
                      </span>
                      <p className="text-slate-200 mt-0.5">{targetAccount?.recommendedAction}</p>
                    </div>

                    {/* Interactive Slack Button Mockups */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                        <Send className="w-3 h-3" />
                        <span>Draft Retention Outreach</span>
                      </button>
                      <button className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Acknowledge Escalation</span>
                      </button>
                      <button className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                        <ExternalLink className="w-3 h-3" />
                        <span>Open Radar Dashboard</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Email Digest Mockup */
            <div className="bg-white rounded-xl border border-slate-300 shadow-md overflow-hidden text-slate-800 font-sans">
              {/* Email Client Header */}
              <div className="bg-slate-100 px-5 py-3 border-b border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <div>
                    <strong className="text-slate-600">From:</strong>{' '}
                    <span className="text-slate-900 font-medium">alerts@retentionradar.io</span>
                  </div>
                  <span className="text-slate-400">9:42 AM (0 minutes ago)</span>
                </div>
                <div>
                  <strong className="text-slate-600">To:</strong>{' '}
                  <span className="text-slate-900 font-medium">cs-leadership@company.com</span>
                </div>
                <div>
                  <strong className="text-slate-600">Subject:</strong>{' '}
                  <span className="text-red-700 font-bold">
                    [URGENT RADAR] {targetAccount?.name} Risk Surpassed Threshold (Score: {targetAccount?.riskScore}/100)
                  </span>
                </div>
              </div>

              {/* Email Body */}
              <div className="p-6 space-y-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      RR
                    </div>
                    <span className="font-bold text-slate-900">Retention Radar Executive Dispatch</span>
                  </div>
                  <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                    Score: {targetAccount?.riskScore}/100
                  </span>
                </div>

                <p className="text-slate-700 leading-relaxed">
                  Hi CS Leadership Team,
                </p>

                <p className="text-slate-700 leading-relaxed">
                  Automated telemetry monitoring has detected that <strong>{targetAccount?.name}</strong> has crossed your configured risk threshold (≥{threshold}), currently registering a <strong>Risk Score of {targetAccount?.riskScore}</strong> with <strong>{formatCurrency(targetAccount?.mrr || 0)}/mo in contract MRR</strong>.
                </p>

                <div className="bg-red-50/70 border border-red-200 rounded-xl p-4 space-y-2">
                  <h4 className="font-bold text-red-900 text-xs uppercase tracking-wide">
                    Identified Warning Signs:
                  </h4>
                  <p className="text-slate-700 text-xs italic">
                    "{targetAccount?.explanation}"
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Immediate Retention Action Recommended:
                  </h4>
                  <p className="text-indigo-900 font-semibold bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-xs">
                    {targetAccount?.recommendedAction}
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <a
                    href="#action"
                    onClick={(e) => e.preventDefault()}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                  >
                    Launch Executive Retention Playbook &rarr;
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAlert}
              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Mock Alert Text</span>
                </>
              )}
            </button>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-600" />
                <span>Adjust Threshold (≥{threshold})</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
