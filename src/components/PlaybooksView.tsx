import React, { useState } from 'react';
import { CustomerAccount, PlaybookTemplate, NavigationTab } from '../types';
import { RETENTION_PLAYBOOKS } from '../playbooksData';
import {
  BookOpen,
  Search,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  UserCheck,
  Clock,
  ArrowRight,
  Zap,
  Sliders,
  Filter,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeCopyTextToClipboard } from '../utils/clipboard';

interface PlaybooksViewProps {
  accounts: CustomerAccount[];
  initialSelectedAccount?: CustomerAccount | null;
  onNavigateToTab: (tab: NavigationTab) => void;
  onInspectAccountInTable: (account: CustomerAccount) => void;
}

export const PlaybooksView: React.FC<PlaybooksViewProps> = ({
  accounts,
  initialSelectedAccount,
  onNavigateToTab,
  onInspectAccountInTable,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePlaybook, setActivePlaybook] = useState<PlaybookTemplate | null>(null);
  const [targetAccount, setTargetAccount] = useState<CustomerAccount>(
    initialSelectedAccount || accounts.find((a) => a.riskScore >= 65) || accounts[0]
  );
  const [customizedBody, setCustomizedBody] = useState<string>('');
  const [customizedSubject, setCustomizedSubject] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [dispatchedSuccess, setDispatchedSuccess] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const categories = [
    { id: 'all', label: 'All Playbooks' },
    { id: 'Executive', label: 'Executive' },
    { id: 'Product Adoption', label: 'Product Adoption' },
    { id: 'Commercial & Renewal', label: 'Commercial & Renewal' },
    { id: 'Technical Health', label: 'Technical Health' },
  ];

  const filteredPlaybooks = RETENTION_PLAYBOOKS.filter((pb) => {
    const matchesCategory = selectedCategory === 'all' || pb.category === selectedCategory;
    const matchesSearch =
      pb.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pb.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pb.targetSymptoms.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const interpolateTemplate = (text: string, account: CustomerAccount) => {
    return text
      .replace(/\{\{account_name\}\}/g, account.name)
      .replace(/\{\{renewal_days\}\}/g, account.contractRenewalDays.toString())
      .replace(/\{\{plan_tier\}\}/g, account.planTier)
      .replace(/\{\{recommended_action\}\}/g, account.recommendedAction)
      .replace(/\{\{risk_score\}\}/g, account.riskScore.toString());
  };

  const handleOpenExecutionModal = (playbook: PlaybookTemplate) => {
    setActivePlaybook(playbook);
    setCustomizedSubject(interpolateTemplate(playbook.emailSubjectTemplate, targetAccount));
    setCustomizedBody(interpolateTemplate(playbook.emailBodyTemplate, targetAccount));
    setCompletedSteps({});
    setDispatchedSuccess(false);
    setCopied(false);
  };

  const handleAccountChange = (accountId: string) => {
    const found = accounts.find((a) => a.id === accountId);
    if (found && activePlaybook) {
      setTargetAccount(found);
      setCustomizedSubject(interpolateTemplate(activePlaybook.emailSubjectTemplate, found));
      setCustomizedBody(interpolateTemplate(activePlaybook.emailBodyTemplate, found));
    }
  };

  const handleCopyEmail = async () => {
    const fullText = `Subject: ${customizedSubject}\n\n${customizedBody}`;
    await safeCopyTextToClipboard(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDispatchAction = () => {
    setDispatchedSuccess(true);
    setTimeout(() => {
      setDispatchedSuccess(false);
      setActivePlaybook(null);
    }, 2500);
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'Critical':
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'High':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200/80';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 shadow-2xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Customer Retention Playbook Templates
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Standard Operating Procedures and personalized outreach workflows ready to apply directly to any at-risk account.
            </p>
          </div>

          {/* Search box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search playbooks or symptoms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200/80 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 placeholder:text-slate-400 font-medium transition-all"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat.label}
            </button>
          ))}
          <span className="text-xs text-slate-400 ml-auto font-medium">
            Showing {filteredPlaybooks.length} templates
          </span>
        </div>
      </div>

      {/* Playbooks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlaybooks.map((playbook) => (
          <div
            key={playbook.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3.5">
              {/* Badges */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-2xs">
                  {playbook.category}
                </span>
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border shadow-2xs ${getUrgencyBadge(playbook.urgency)}`}>
                  {playbook.urgency} Urgency
                </span>
              </div>

              {/* Title & Description */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors font-heading">
                  {playbook.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed font-medium">
                  {playbook.description}
                </p>
              </div>

              {/* Risk Trigger Criteria */}
              <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Target Trigger Criteria:
                </span>
                <span className="text-xs font-bold text-indigo-900 block font-heading">
                  {playbook.riskThreshold}
                </span>
              </div>

              {/* Target Symptoms */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Key Warning Signals:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {playbook.targetSymptoms.slice(0, 3).map((symptom, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                    >
                      • {symptom}
                    </span>
                  ))}
                  {playbook.targetSymptoms.length > 3 && (
                    <span className="text-[10px] font-medium text-slate-400 px-1 py-0.5">
                      +{playbook.targetSymptoms.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Multi-step execution preview */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Execution Sequence ({playbook.steps.length} Steps):
                </span>
                <div className="space-y-1 text-xs text-slate-600 font-medium">
                  {playbook.steps.slice(0, 2).map((step) => (
                    <div key={step.id} className="flex items-start gap-1.5">
                      <span className="font-bold text-slate-400">{step.id}.</span>
                      <span className="line-clamp-1">{step.task}</span>
                    </div>
                  ))}
                  {playbook.steps.length > 2 && (
                    <span className="text-[11px] text-indigo-600 font-bold block">
                      +{playbook.steps.length - 2} subsequent protocol steps
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 italic font-medium">
                Pre-configured template
              </span>
              <button
                onClick={() => handleOpenExecutionModal(playbook)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-indigo-500/20"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Apply to Account</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Execution & Customization Modal */}
      <AnimatePresence>
        {activePlaybook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-200/80 bg-slate-50/80 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-700 border border-indigo-200/60 shadow-2xs">
                      {activePlaybook.category} Playbook
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {activePlaybook.urgency} Urgency Protocol
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1.5 font-heading">
                    Execute: {activePlaybook.title}
                  </h3>
                </div>

                <button
                  onClick={() => setActivePlaybook(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 overflow-y-auto space-y-5 flex-1 text-xs">
                {/* 1. Account Selector */}
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label htmlFor="select-target-account" className="font-extrabold text-indigo-950 uppercase tracking-wider text-[11px] font-heading">
                      Target Account for Intervention:
                    </label>
                    <span className="text-slate-500 text-[11px] font-medium">
                      Risk Score: <strong className="text-rose-600 font-heading">{targetAccount.riskScore}/100</strong> • Renewal: {targetAccount.contractRenewalDays}d
                    </span>
                  </div>

                  <select
                    id="select-target-account"
                    value={targetAccount.id}
                    onChange={(e) => handleAccountChange(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl border border-indigo-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-2xs"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.planTier} Plan) — Risk {acc.riskScore}/100 • Renewal in {acc.contractRenewalDays}d
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Action Step Checklist */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold uppercase tracking-wider text-slate-700 text-[11px] font-heading">
                      Playbook Execution Checklist
                    </h4>
                    <span className="text-slate-400 text-[11px] font-medium">
                      Check off tasks as completed by team
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activePlaybook.steps.map((step) => {
                      const isDone = !!completedSteps[step.id];
                      return (
                        <div
                          key={step.id}
                          onClick={() =>
                            setCompletedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                          }
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                            isDone
                              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900 shadow-2xs'
                              : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                  {step.id}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className={`font-semibold ${isDone ? 'line-through text-emerald-800' : 'text-slate-800'}`}>
                                {step.task}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                                Assigned: {step.owner} • Timeline: {step.timeframe}
                              </div>
                            </div>
                          </div>

                          <span className="text-[10px] font-extrabold uppercase text-slate-400 shrink-0">
                            {isDone ? 'Completed' : 'Pending'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Personalized Email Outreach Draft */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold uppercase tracking-wider text-slate-700 text-[11px] font-heading">
                      Interpolated Outreach Email
                    </h4>
                    <button
                      onClick={handleCopyEmail}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied to Clipboard!' : 'Copy Draft'}</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[10px] uppercase font-extrabold text-slate-400 block mb-1">
                        Subject:
                      </label>
                      <input
                        type="text"
                        value={customizedSubject}
                        onChange={(e) => setCustomizedSubject(e.target.value)}
                        className="w-full p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-extrabold text-slate-400 block mb-1">
                        Body Content (Editable):
                      </label>
                      <textarea
                        rows={7}
                        value={customizedBody}
                        onChange={(e) => setCustomizedBody(e.target.value)}
                        className="w-full p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 text-xs font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed transition-all shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Outcome Target */}
                <div className="p-3.5 rounded-xl bg-slate-100/80 border border-slate-200/80 text-xs text-slate-600 font-medium">
                  <span className="font-bold text-slate-900 font-heading">Target Outcome: </span>
                  {activePlaybook.outcomeMetrics}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 border-t border-slate-200/80 bg-slate-50 flex items-center justify-between gap-3">
                <button
                  onClick={() => onInspectAccountInTable(targetAccount)}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <span>Inspect {targetAccount.name} in Table</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActivePlaybook(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300/80 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer active:scale-95"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleDispatchAction}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-indigo-500/20"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{dispatchedSuccess ? '✓ Dispatched & Logged!' : 'Dispatch Playbook'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
