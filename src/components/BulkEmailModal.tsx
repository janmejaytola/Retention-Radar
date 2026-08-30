import React, { useState } from 'react';
import { Mail, Check, Copy, Send, Sparkles, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CustomerAccount } from '../types';
import { safeCopyTextToClipboard } from '../utils/clipboard';

export interface EmailDraft {
  accountId: string;
  accountName: string;
  contactName: string;
  subject: string;
  body: string;
  riskScore: number;
  mrr: number;
  status?: 'draft' | 'copied' | 'sent';
}

interface BulkEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  drafts: EmailDraft[];
  isLoading: boolean;
  onRegenerate: () => void;
}

export const BulkEmailModal: React.FC<BulkEmailModalProps> = ({
  isOpen,
  onClose,
  drafts,
  isLoading,
  onRegenerate,
}) => {
  const [activeDraftIdx, setActiveDraftIdx] = useState(0);
  const [localDrafts, setLocalDrafts] = useState<EmailDraft[]>(drafts);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  React.useEffect(() => {
    setLocalDrafts(drafts);
    if (drafts.length > 0 && activeDraftIdx >= drafts.length) {
      setActiveDraftIdx(0);
    }
  }, [drafts]);

  if (!isOpen) return null;

  const currentDraft = localDrafts[activeDraftIdx] || localDrafts[0];

  const handleCopy = async (draft: EmailDraft) => {
    const text = `To: ${draft.contactName}\nSubject: ${draft.subject}\n\n${draft.body}`;
    await safeCopyTextToClipboard(text);
    setCopiedId(draft.accountId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUpdateCurrent = (field: 'subject' | 'body', value: string) => {
    setLocalDrafts((prev) =>
      prev.map((d, idx) => (idx === activeDraftIdx ? { ...d, [field]: value } : d))
    );
  };

  const handleMarkSent = (idx: number) => {
    setLocalDrafts((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, status: 'sent' } : d))
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Critical Retention Outreach Queue</span>
                <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-bold">
                  {localDrafts.length} High-Risk Accounts
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Gemini-crafted retention emails targeting key stakeholders with immediate intervention plans.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Drafting...' : 'Regenerate Drafts'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-slate-700">
              Generating tailored retention outreach with Gemini AI...
            </p>
            <p className="text-xs text-slate-400">
              Synthesizing support ticket history, contract deadlines, and tailored executive talking points.
            </p>
          </div>
        ) : localDrafts.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-base font-bold text-slate-800">No Critical Accounts Pending</h4>
            <p className="text-xs text-slate-400 mt-1">
              All accounts have risk scores below 65 or have already received retention actions.
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
            {/* Sidebar list of accounts */}
            <div className="w-full md:w-72 border-r border-slate-200 bg-slate-50/50 overflow-y-auto p-3 space-y-2 shrink-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
                Accounts Queue
              </span>
              {localDrafts.map((draft, idx) => {
                const isActive = idx === activeDraftIdx;
                return (
                  <button
                    key={draft.accountId}
                    onClick={() => setActiveDraftIdx(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white border-red-300 shadow-xs ring-1 ring-red-200'
                        : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {draft.accountName}
                      </span>
                      <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                        {draft.riskScore}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      ${draft.mrr.toLocaleString()}/mo • {draft.contactName}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className={draft.status === 'sent' ? 'text-emerald-600 font-bold' : 'text-slate-400 font-medium'}>
                        {draft.status === 'sent' ? '✓ Queued / Sent' : 'Draft Ready'}
                      </span>
                      {isActive && (
                        <span className="text-red-600 font-semibold">Editing →</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Main Email Editor Panel */}
            {currentDraft && (
              <div className="flex-1 min-h-0 p-6 overflow-y-auto flex flex-col space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Outreach to {currentDraft.accountName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Recipient: <strong className="text-slate-700">{currentDraft.contactName}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(currentDraft)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      {copiedId === currentDraft.accountId ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-600" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleMarkSent(activeDraftIdx)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{currentDraft.status === 'sent' ? 'Sent Again' : 'Mark as Sent'}</span>
                    </button>
                  </div>
                </div>

                {/* Subject Line Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={currentDraft.subject}
                    onChange={(e) => handleUpdateCurrent('subject', e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>

                {/* Email Body Textarea */}
                <div className="flex-1 flex flex-col min-h-[220px]">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Email Body
                  </label>
                  <textarea
                    rows={10}
                    value={currentDraft.body}
                    onChange={(e) => handleUpdateCurrent('body', e.target.value)}
                    className="w-full flex-1 p-3.5 text-xs text-slate-800 leading-relaxed border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 resize-none font-sans"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>
            {localDrafts.filter((d) => d.status === 'sent').length} of {localDrafts.length} emails dispatched
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
