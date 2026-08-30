import React, { useState } from 'react';
import {
  Bell,
  Sliders,
  X,
  Check,
  AlertTriangle,
  Radio,
  Sparkles,
  ShieldAlert,
  Send,
  MessageSquare,
  Mail,
} from 'lucide-react';
import { CustomerAccount } from '../types';

interface RiskThresholdSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  threshold: number;
  onSaveThreshold: (newThreshold: number) => void;
  accounts: CustomerAccount[];
  onOpenAlertPreview?: () => void;
  onOpenNotificationPreview?: () => void;
}

export const RiskThresholdSettingsModal: React.FC<RiskThresholdSettingsModalProps> = ({
  isOpen,
  onClose,
  threshold,
  onSaveThreshold,
  accounts,
  onOpenAlertPreview,
  onOpenNotificationPreview,
}) => {
  const [localThreshold, setLocalThreshold] = useState<number>(threshold);
  const [notifySlack, setNotifySlack] = useState<boolean>(true);
  const [notifyEmail, setNotifyEmail] = useState<boolean>(true);
  const [cadence, setCadence] = useState<'immediate' | 'daily' | 'weekly'>('immediate');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  React.useEffect(() => {
    setLocalThreshold(threshold);
  }, [threshold, isOpen]);

  if (!isOpen) return null;

  const accountsExceeding = accounts.filter((a) => a.riskScore >= localThreshold);

  const handleSave = () => {
    onSaveThreshold(localThreshold);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Risk Alert Threshold Settings</span>
              </h3>
              <p className="text-xs text-slate-500">
                Configure automated threshold triggers and fleet escalation rules.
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

        {/* Body Content */}
        <div className="p-6 space-y-6">
          {/* Threshold Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Alert Risk Threshold
                </label>
                <span className="text-xs text-slate-500">
                  Notify team whenever an account's risk score exceeds this level
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-1 rounded-xl">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span className="text-lg font-extrabold text-red-600">≥ {localThreshold}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <input
                id="input-threshold-slider"
                type="range"
                min="40"
                max="95"
                step="5"
                value={localThreshold}
                onChange={(e) => setLocalThreshold(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-semibold">
                <span>40 (Sensitive)</span>
                <span>65 (Critical)</span>
                <span>75 (Default)</span>
                <span>85 (Extreme)</span>
                <span>95 (Churn Imminent)</span>
              </div>
            </div>
          </div>

          {/* Accounts currently affected preview */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">
                Accounts currently exceeding threshold:
              </span>
              <span className="font-extrabold text-red-600 bg-red-100 px-2 py-0.5 rounded-md text-[11px]">
                {accountsExceeding.length} accounts
              </span>
            </div>

            {accountsExceeding.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1 max-h-24 overflow-y-auto">
                {accountsExceeding.map((acc) => (
                  <span
                    key={acc.id}
                    className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-medium shadow-2xs"
                  >
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <strong>{acc.name}</strong>
                    <span className="text-red-600 font-bold">({acc.riskScore})</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No active accounts currently exceed this score threshold.
              </p>
            )}
          </div>

          {/* Simulated Notification Channels */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Simulated Delivery Channels
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={notifySlack}
                  onChange={(e) => setNotifySlack(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  <span>#cs-retention-alerts</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Leadership Email</span>
                </div>
              </label>
            </div>
          </div>

          {/* Link to Alert Preview */}
          <div className="pt-1 flex items-center justify-between text-xs text-indigo-600 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
            <span className="text-slate-600">Want to see what live triggers look like?</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenAlertPreview) {
                  onOpenAlertPreview();
                } else if (onOpenNotificationPreview) {
                  onOpenNotificationPreview();
                }
              }}
              className="font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Alert Mockup</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="btn-save-threshold"
            type="button"
            onClick={handleSave}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Alert Threshold</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
