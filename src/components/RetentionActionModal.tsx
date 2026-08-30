import React, { useState } from 'react';
import { CustomerAccount } from '../types';
import { X, Copy, Check, Send, Sparkles, Mail, FileText } from 'lucide-react';
import { safeCopyTextToClipboard } from '../utils/clipboard';

interface RetentionActionModalProps {
  account: CustomerAccount | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RetentionActionModal: React.FC<RetentionActionModalProps> = ({
  account,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !account) return null;

  const [copied, setCopied] = useState(false);

  const subject = `Executive Check-in & Priority Support Review — ${account.name} & Platform Team`;
  const body = `Hi ${account.name} Team,

I'm reaching out from the Executive Customer Success team. We've been reviewing your account telemetry and want to make sure your team has all the dedicated engineering and workflow resources needed leading up to your upcoming renewal in ${account.contractRenewalDays} days.

Action Plan & Next Steps:
• ${account.recommendedAction}
• Direct review of open support escalations to ensure 100% resolution.
• Complimentary optimization session with our Lead Solutions Architect.

Would you have 20 minutes this Thursday or Friday for a quick sync?

Best regards,
Head of Customer Success`;

  const fullText = `Subject: ${subject}\n\n${body}`;

  const handleCopy = async () => {
    await safeCopyTextToClipboard(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-600 text-white">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-['Plus_Jakarta_Sans']">
                Execute Retention Playbook
              </h3>
              <p className="text-xs text-slate-500">
                Personalized intervention for <strong className="text-slate-800">{account.name}</strong>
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

        {/* Modal Content */}
        <div className="p-6 space-y-4">
          {/* AI Recommended Strategy Highlight */}
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Target Strategy</span>
            </div>
            <p className="text-amber-900/90 font-medium leading-relaxed">
              {account.recommendedAction}
            </p>
          </div>

          {/* Email Draft View */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Pre-Drafted Outreach Email:
            </label>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 font-mono space-y-2 max-h-64 overflow-y-auto">
              <div className="pb-2 border-b border-slate-200/80 font-sans">
                <span className="text-slate-400 font-mono text-[11px]">Subject: </span>
                <span className="font-semibold text-slate-900">{subject}</span>
              </div>
              <div className="whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed pt-1">
                {body}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="text-[11px] text-slate-400">
              Score: <strong className="text-rose-600 font-bold">{account.riskScore}/100</strong> • Tier: {account.planTier}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xs cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                    <span>Copy Email Template</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
