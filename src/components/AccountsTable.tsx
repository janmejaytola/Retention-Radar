import React from 'react';
import { CustomerAccount } from '../types';
import { AccountRow } from './AccountRow';
import { ArrowUpDown, ArrowUp, ArrowDown, ArrowRightLeft, X } from 'lucide-react';

export type SortField = 'riskScore' | 'name' | 'lastLoginDaysAgo' | 'supportTicketCount' | 'usageTrend' | 'mrr';
export type SortDirection = 'asc' | 'desc';

interface AccountsTableProps {
  accounts: CustomerAccount[];
  expandedId: string | null;
  onToggleExpand: (id: string) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onOpenWhatIf: (account: CustomerAccount) => void;
  onOpenRetentionAction: (account: CustomerAccount) => void;
  onReanalyzeSingle: (account: CustomerAccount) => void;
  analyzingId: string | null;
  alertThreshold?: number;
  selectedCompareIds?: string[];
  onToggleCompare?: (account: CustomerAccount) => void;
  onOpenCompareModal?: () => void;
  onClearCompare?: () => void;
}

export const AccountsTable: React.FC<AccountsTableProps> = ({
  accounts,
  expandedId,
  onToggleExpand,
  sortField,
  sortDirection,
  onSort,
  onOpenWhatIf,
  onOpenRetentionAction,
  onReanalyzeSingle,
  analyzingId,
  alertThreshold,
  selectedCompareIds = [],
  onToggleCompare,
  onOpenCompareModal,
  onClearCompare,
}) => {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />;
    }
    return sortDirection === 'desc' ? (
      <ArrowDown className="w-3 h-3 text-slate-900 font-bold" />
    ) : (
      <ArrowUp className="w-3 h-3 text-slate-900 font-bold" />
    );
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col min-h-0 overflow-hidden relative transition-all">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider z-10">
            <tr>
              {/* Compare Checkbox Column */}
              <th className="pl-4 pr-1 py-3.5 text-center w-8 select-none">
                <span className="text-[10px] font-bold text-slate-400" title="Select accounts to compare">
                  ⇄
                </span>
              </th>

              {/* Customer Name */}
              <th
                id="th-sort-name"
                onClick={() => onSort('name')}
                className="px-4 py-3.5 cursor-pointer group hover:bg-slate-100/70 transition-colors select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700">Customer Name</span>
                  {renderSortIcon('name')}
                </div>
              </th>

              {/* Plan */}
              <th className="px-4 py-3.5">
                <span className="font-bold text-slate-700">Plan</span>
              </th>

              {/* Usage */}
              <th
                id="th-sort-trend"
                onClick={() => onSort('usageTrend')}
                className="px-4 py-3.5 text-center cursor-pointer group hover:bg-slate-100/70 transition-colors select-none"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-bold text-slate-700">Usage</span>
                  {renderSortIcon('usageTrend')}
                </div>
              </th>

              {/* Tickets */}
              <th
                id="th-sort-tickets"
                onClick={() => onSort('supportTicketCount')}
                className="px-4 py-3.5 text-center cursor-pointer group hover:bg-slate-100/70 transition-colors select-none"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-bold text-slate-700">Tickets</span>
                  {renderSortIcon('supportTicketCount')}
                </div>
              </th>

              {/* Last Login */}
              <th
                id="th-sort-login"
                onClick={() => onSort('lastLoginDaysAgo')}
                className="px-4 py-3.5 cursor-pointer group hover:bg-slate-100/70 transition-colors select-none"
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700">Last Login</span>
                  {renderSortIcon('lastLoginDaysAgo')}
                </div>
              </th>

              {/* 6-Week Risk Trend */}
              <th className="px-4 py-3.5 text-center">
                <span className="font-bold text-slate-700">6-Wk Trend</span>
              </th>

              {/* Risk Score */}
              <th
                id="th-sort-risk"
                onClick={() => onSort('riskScore')}
                className="px-6 py-3.5 text-right cursor-pointer group hover:bg-slate-100/70 transition-colors select-none"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span className="font-bold text-slate-700">Risk Score</span>
                  {renderSortIcon('riskScore')}
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="text-sm divide-y divide-slate-100">
            {accounts.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center">
                  <div className="max-w-xs mx-auto space-y-2">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center mx-auto text-slate-400">
                      <ArrowUpDown className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-bold text-slate-800 font-heading">No matching customer accounts</p>
                    <p className="text-xs text-slate-500 font-medium">Try relaxing your search query or selecting a broader risk filter.</p>
                  </div>
                </td>
              </tr>
            ) : (
              accounts.map((acc) => (
                <AccountRow
                  key={acc.id}
                  account={acc}
                  isExpanded={expandedId === acc.id}
                  onToggleExpand={() => onToggleExpand(acc.id)}
                  onOpenWhatIf={onOpenWhatIf}
                  onOpenRetentionAction={onOpenRetentionAction}
                  onReanalyzeSingle={onReanalyzeSingle}
                  isAnalyzing={analyzingId === acc.id}
                  alertThreshold={alertThreshold}
                  isSelectedForCompare={selectedCompareIds.includes(acc.id)}
                  onToggleCompare={onToggleCompare}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Floating Comparison Action Bar */}
      {selectedCompareIds.length > 0 && (
        <div className="sticky bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md text-white px-6 py-3.5 border-t border-slate-800 flex items-center justify-between z-20 shadow-lg animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-2xs">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <span className="font-bold text-white">
                {selectedCompareIds.length} of 2 accounts selected
              </span>
              <span className="text-slate-400 ml-2 hidden sm:inline">
                {selectedCompareIds.length === 2
                  ? 'Ready to view comparative signals side-by-side!'
                  : 'Select 1 more account to launch side-by-side comparison'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClearCompare}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Clear
            </button>
            <button
              id="btn-open-compare"
              disabled={selectedCompareIds.length !== 2}
              onClick={onOpenCompareModal}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-95 ${
                selectedCompareIds.length === 2
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                  : 'bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Compare 2 Accounts Side-by-Side</span>
            </button>
          </div>
        </div>
      )}

      {/* Table Footer */}
      <div className="mt-auto border-t border-slate-200/80 px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between bg-slate-50/80 rounded-b-2xl gap-2 text-xs">
        <p className="text-slate-500 font-medium">
          Generated by Gemini AI • Live telemetry synced • <span className="font-bold text-slate-700">{accounts.length}</span> accounts displayed
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 mr-1">Sort: {sortField} ({sortDirection})</span>
          <button
            onClick={() => {
              const el = document.getElementById('input-account-search');
              el?.focus();
            }}
            className="px-3 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            Find Account
          </button>
        </div>
      </div>
    </section>
  );
};
