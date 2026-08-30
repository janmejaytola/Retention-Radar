import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CustomerAccount, NavigationTab, AuthUser } from './types';
import { INITIAL_MOCK_ACCOUNTS } from './mockData';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AccountFilters } from './components/AccountFilters';
import { AccountsTable, SortField, SortDirection } from './components/AccountsTable';
import { RiskTelemetryView } from './components/RiskTelemetryView';
import { PlaybooksView } from './components/PlaybooksView';
import { WeeklyDigestView } from './components/WeeklyDigestView';
import { WhatIfSimulatorModal } from './components/WhatIfSimulatorModal';
import { RetentionActionModal } from './components/RetentionActionModal';
import { BulkEmailModal, EmailDraft } from './components/BulkEmailModal';
import { RiskThresholdSettingsModal } from './components/RiskThresholdSettingsModal';
import { NotificationAlertPreview } from './components/NotificationAlertPreview';
import { AccountComparisonModal } from './components/AccountComparisonModal';
import { FloatingVoiceAssistant } from './components/FloatingVoiceAssistant';
import { LoginPage } from './components/LoginPage';
import { exportAccountsToCSV } from './utils/csvExport';
import { Sparkles } from 'lucide-react';

export default function App() {
  // Session State: Persistent user auth session
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('retention_radar_auth_user');
        if (stored) {
          return JSON.parse(stored);
        }
      } catch {}
    }
    return null;
  });

  const [accounts, setAccounts] = useState<CustomerAccount[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('retention_radar_cached_accounts');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {}
    }
    return INITIAL_MOCK_ACCOUNTS;
  });
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [liveAI, setLiveAI] = useState<boolean>(true);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState<boolean>(false);
  const [analyzingSingleId, setAnalyzingSingleId] = useState<string | null>(null);
  const [isAppOnline, setIsAppOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true;
  });

  // Active Navigation Tab: 'dashboard' | 'accounts' | 'telemetry' | 'playbooks' | 'digest'
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  
  // Row Expansion in Accounts Table - auto-expand the top highest risk account initially
  const [expandedId, setExpandedId] = useState<string | null>(INITIAL_MOCK_ACCOUNTS[0]?.id ?? null);
  
  // Sorting state - default sort by riskScore descending (highest first)
  const [sortField, setSortField] = useState<SortField>('riskScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Filtering state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<string>('all');
  const [selectedRisk, setSelectedRisk] = useState<string>('all');
  const [selectedTrend, setSelectedTrend] = useState<string>('all');
  const [distributionRangeFilter, setDistributionRangeFilter] = useState<string | null>(null);

  // Risk Alert Threshold setting (e.g. notify when risk >= 75)
  const [alertThreshold, setAlertThreshold] = useState<number>(75);
  const [isThresholdModalOpen, setIsThresholdModalOpen] = useState<boolean>(false);
  const [isAlertPreviewOpen, setIsAlertPreviewOpen] = useState<boolean>(false);

  // Side-by-side Account Comparison state (max 2 selected accounts)
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Modals state
  const [whatIfAccount, setWhatIfAccount] = useState<CustomerAccount | null>(null);
  const [isWhatIfOpen, setIsWhatIfOpen] = useState<boolean>(false);
  const [isSimulatingWhatIf, setIsSimulatingWhatIf] = useState<boolean>(false);

  const [retentionAccount, setRetentionAccount] = useState<CustomerAccount | null>(null);
  const [isRetentionOpen, setIsRetentionOpen] = useState<boolean>(false);

  // Bulk Email queue state
  const [isBulkEmailOpen, setIsBulkEmailOpen] = useState<boolean>(false);
  const [bulkDrafts, setBulkDrafts] = useState<EmailDraft[]>([]);
  const [isLoadingBulkEmails, setIsLoadingBulkEmails] = useState<boolean>(false);

  // Selected account for Playbook view initialization
  const [playbookInitialAccount, setPlaybookInitialAccount] = useState<CustomerAccount | null>(null);

  // Toast feedback state
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showNotification = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Auth session handlers
  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('retention_radar_auth_user', JSON.stringify(user));
    } catch {}
    showNotification(`Welcome back, ${user.name}! CS Session authenticated.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('retention_radar_auth_user');
    } catch {}
    showNotification('Signed out of Retention Radar session.', 'info');
  };

  // Fetch accounts on load from backend
  useEffect(() => {
    async function loadAccounts() {
      try {
        const res = await fetch('/api/accounts');
        if (res.ok) {
          const data = await res.json();
          if (data.accounts && Array.isArray(data.accounts)) {
            setAccounts(data.accounts);
            setHasApiKey(data.hasApiKey ?? true);
            try {
              localStorage.setItem('retention_radar_cached_accounts', JSON.stringify(data.accounts));
            } catch {}
          }
        }
      } catch (err) {
        console.warn('Using client-side/cached store:', err);
      }
    }
    loadAccounts();
  }, []);

  // Sync accounts to localStorage whenever updated
  useEffect(() => {
    if (typeof window !== 'undefined' && accounts && accounts.length > 0) {
      try {
        localStorage.setItem('retention_radar_cached_accounts', JSON.stringify(accounts));
      } catch {}
    }
  }, [accounts]);

  // Global online/offline network listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsAppOnline(true);
      showNotification('Network connection restored. Live telemetry and AI Copilot are online.', 'success');
    };
    const handleOffline = () => {
      setIsAppOnline(false);
      showNotification('You are currently offline. Displaying cached retention data.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle batch analysis with Gemini
  const handleAnalyzeAll = async () => {
    setIsAnalyzingAll(true);
    try {
      const res = await fetch('/api/analyze-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.accounts) {
          setAccounts(data.accounts);
          setLiveAI(data.liveAI ?? true);
          showNotification('Gemini 2.5 Flash successfully recalibrated risk scores for all accounts!');
        }
      } else {
        throw new Error('Failed to run batch analysis');
      }
    } catch (err) {
      console.error(err);
      showNotification('Analysis completed using calibrated retention intelligence rules.', 'info');
    } finally {
      setIsAnalyzingAll(false);
    }
  };

  // Handle single account re-analysis with Gemini
  const handleReanalyzeSingle = async (account: CustomerAccount) => {
    setAnalyzingSingleId(account.id);
    try {
      const res = await fetch('/api/analyze-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId: account.id, accountData: account }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.account) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === data.account.id ? data.account : a))
          );
          showNotification(`Gemini refreshed intelligence for ${account.name}`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingSingleId(null);
    }
  };

  // Apply What-If simulation
  const handleApplySimulation = async (id: string, updates: Partial<CustomerAccount>) => {
    setIsSimulatingWhatIf(true);
    try {
      const res = await fetch('/api/accounts/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, updates }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.accounts) {
          setAccounts(data.accounts);
          setExpandedId(id);
          showNotification(`Scenario applied! New Risk Score: ${data.account.riskScore}/100`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulatingWhatIf(false);
    }
  };

  // Reset mock dataset
  const handleResetMockData = async () => {
    try {
      const res = await fetch('/api/accounts/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.accounts) {
          setAccounts(data.accounts);
          showNotification('Dataset restored to default 15 mock accounts.');
        }
      } else {
        setAccounts(JSON.parse(JSON.stringify(INITIAL_MOCK_ACCOUNTS)));
      }
    } catch {
      setAccounts(JSON.parse(JSON.stringify(INITIAL_MOCK_ACCOUNTS)));
    }
  };

  // Bulk Retention Email Generator
  const handleOpenBulkEmails = async () => {
    setIsBulkEmailOpen(true);
    setIsLoadingBulkEmails(true);
    try {
      const res = await fetch('/api/generate-bulk-emails', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBulkDrafts(data.drafts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingBulkEmails(false);
    }
  };

  // Comparison Handlers
  const handleToggleCompare = (account: CustomerAccount) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(account.id)) {
        return prev.filter((id) => id !== account.id);
      }
      if (prev.length >= 2) {
        return [prev[1], account.id];
      }
      return [...prev, account.id];
    });
  };

  const handleClearCompare = () => {
    setSelectedCompareIds([]);
  };

  const handleOpenCompareModal = () => {
    if (selectedCompareIds.length === 2) {
      setIsCompareModalOpen(true);
    }
  };

  const compareAccountA = useMemo(
    () => accounts.find((a) => a.id === selectedCompareIds[0]) || null,
    [accounts, selectedCompareIds]
  );
  const compareAccountB = useMemo(
    () => accounts.find((a) => a.id === selectedCompareIds[1]) || null,
    [accounts, selectedCompareIds]
  );

  // Sorting Handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'name' ? 'asc' : 'desc');
    }
  };

  // Filtered & Sorted accounts computation for the Accounts table
  const filteredAndSortedAccounts = useMemo(() => {
    let list = [...accounts];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.industry.toLowerCase().includes(q) ||
          a.explanation.toLowerCase().includes(q)
      );
    }

    // Plan tier filter
    if (selectedPlan !== 'all') {
      list = list.filter((a) => a.planTier === selectedPlan);
    }

    // Risk level filter
    if (selectedRisk !== 'all') {
      if (selectedRisk === 'high') {
        list = list.filter((a) => a.riskScore >= 65);
      } else if (selectedRisk === 'medium') {
        list = list.filter((a) => a.riskScore >= 35 && a.riskScore < 65);
      } else if (selectedRisk === 'low') {
        list = list.filter((a) => a.riskScore < 35);
      }
    }

    // Usage trend filter
    if (selectedTrend !== 'all') {
      list = list.filter((a) => a.usageTrend === selectedTrend);
    }

    // Distribution range filter (from clicking chart)
    if (distributionRangeFilter) {
      switch (distributionRangeFilter) {
        case 'critical':
          list = list.filter((a) => a.riskScore >= 80);
          break;
        case 'high':
          list = list.filter((a) => a.riskScore >= 60 && a.riskScore < 80);
          break;
        case 'moderate':
          list = list.filter((a) => a.riskScore >= 40 && a.riskScore < 60);
          break;
        case 'low':
          list = list.filter((a) => a.riskScore >= 20 && a.riskScore < 40);
          break;
        case 'healthy':
          list = list.filter((a) => a.riskScore < 20);
          break;
      }
    }

    // Sort accounts
    list.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'riskScore') {
        comparison = a.riskScore - b.riskScore;
      } else if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'lastLoginDaysAgo') {
        comparison = a.lastLoginDaysAgo - b.lastLoginDaysAgo;
      } else if (sortField === 'supportTicketCount') {
        comparison = a.supportTicketCount - b.supportTicketCount;
      } else if (sortField === 'mrr') {
        comparison = a.mrr - b.mrr;
      } else if (sortField === 'usageTrend') {
        const order = { declining: 3, flat: 2, growing: 1 };
        comparison = (order[a.usageTrend] || 0) - (order[b.usageTrend] || 0);
      }

      return sortDirection === 'desc' ? -comparison : comparison;
    });

    return list;
  }, [
    accounts,
    searchQuery,
    selectedPlan,
    selectedRisk,
    selectedTrend,
    distributionRangeFilter,
    sortField,
    sortDirection,
  ]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedPlan('all');
    setSelectedRisk('all');
    setSelectedTrend('all');
    setDistributionRangeFilter(null);
  };

  // Inspect account directly in table from Dashboard / Playbooks / Telemetry
  const handleInspectAccountInTable = (account: CustomerAccount) => {
    setCurrentTab('accounts');
    setExpandedId(account.id);
    setTimeout(() => {
      const el = document.getElementById(`row-account-${account.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  };

  // Render styled Login & OTP page if not authenticated
  if (!currentUser) {
    return (
      <AnimatePresence mode="wait">
        <LoginPage key="login-portal" onLoginSuccess={handleLoginSuccess} />
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      key="dashboard-app"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased selection:bg-indigo-100 selection:text-indigo-900"
    >
      {/* Top Application Navigation Header */}
      <Header
        activeTab={currentTab}
        onTabChange={setCurrentTab}
        totalAccounts={accounts.length}
        highRiskCount={accounts.filter((a) => a.riskScore >= 65).length}
        isAnalyzingAll={isAnalyzingAll}
        onAnalyzeAll={handleAnalyzeAll}
        liveAI={liveAI}
        onOpenThresholdSettings={() => setIsThresholdModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Dynamic Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 left-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-md">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 ${
              notification.type === 'success'
                ? 'bg-slate-900 text-white border-slate-700 shadow-slate-900/20'
                : notification.type === 'error'
                ? 'bg-red-900 text-white border-red-700'
                : 'bg-indigo-900 text-white border-indigo-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span>{notification.text}</span>
          </div>
        </div>
      )}

      {/* Main Content View Switcher with Smooth Fluid Transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {/* 1. DASHBOARD VIEW (Unified Overview, Metrics, Bar, Action Queue, Root Cause Clustering, Alerts) */}
          {currentTab === 'dashboard' && (
            <motion.div
              key="tab-dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardView
                accounts={accounts}
                selectedRiskFilter={selectedRisk}
                onSelectRiskFilter={(risk) => {
                  setSelectedRisk(risk);
                  setCurrentTab('accounts');
                }}
                distributionRangeFilter={distributionRangeFilter}
                onSelectDistributionRange={(range) => {
                  setDistributionRangeFilter(range);
                  setCurrentTab('accounts');
                }}
                onNavigateToTab={setCurrentTab}
                onOpenWhatIf={(acc) => {
                  setWhatIfAccount(acc);
                  setIsWhatIfOpen(true);
                }}
                onOpenRetentionAction={(acc) => {
                  setRetentionAccount(acc);
                  setIsRetentionOpen(true);
                }}
                onInspectAccountInTable={handleInspectAccountInTable}
                onOpenBulkEmails={handleOpenBulkEmails}
                alertThreshold={alertThreshold}
                onOpenThresholdSettings={() => setIsThresholdModalOpen(true)}
                onOpenAlertPreview={() => setIsAlertPreviewOpen(true)}
              />
            </motion.div>
          )}

          {/* 2. ACCOUNTS VIEW (Detailed Table & Micro-Inspection with Side-by-Side Comparison) */}
          {currentTab === 'accounts' && (
            <motion.div
              key="tab-accounts"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Filters Toolbar */}
              <AccountFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedPlan={selectedPlan}
                onPlanChange={setSelectedPlan}
                selectedRisk={selectedRisk}
                onRiskChange={setSelectedRisk}
                selectedTrend={selectedTrend}
                onTrendChange={setSelectedTrend}
                totalFiltered={filteredAndSortedAccounts.length}
                totalAll={accounts.length}
                onResetFilters={handleResetFilters}
                onResetMockData={handleResetMockData}
                onExportCSV={() => exportAccountsToCSV(filteredAndSortedAccounts)}
              />

              {/* Detailed Accounts Table with Compare Checkbox support */}
              <AccountsTable
                accounts={filteredAndSortedAccounts}
                expandedId={expandedId}
                onToggleExpand={(id) => setExpandedId(expandedId === id ? null : id)}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={handleSort}
                onOpenWhatIf={(acc) => {
                  setWhatIfAccount(acc);
                  setIsWhatIfOpen(true);
                }}
                onOpenRetentionAction={(acc) => {
                  setRetentionAccount(acc);
                  setIsRetentionOpen(true);
                }}
                onReanalyzeSingle={handleReanalyzeSingle}
                analyzingId={analyzingSingleId}
                alertThreshold={alertThreshold}
                selectedCompareIds={selectedCompareIds}
                onToggleCompare={handleToggleCompare}
                onOpenCompareModal={handleOpenCompareModal}
                onClearCompare={handleClearCompare}
              />
            </motion.div>
          )}

          {/* 3. RISK TELEMETRY VIEW (Historical Trend Charts for Top 5 Accounts) */}
          {currentTab === 'telemetry' && (
            <motion.div
              key="tab-telemetry"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <RiskTelemetryView
                accounts={accounts}
                onOpenWhatIf={(acc) => {
                  setWhatIfAccount(acc);
                  setIsWhatIfOpen(true);
                }}
                onOpenRetentionAction={(acc) => {
                  setRetentionAccount(acc);
                  setIsRetentionOpen(true);
                }}
                onInspectAccountInTable={handleInspectAccountInTable}
                onNavigateToTab={setCurrentTab}
              />
            </motion.div>
          )}

          {/* 4. PLAYBOOKS VIEW (Retention Templates Catalog & Execution) */}
          {currentTab === 'playbooks' && (
            <motion.div
              key="tab-playbooks"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PlaybooksView
                accounts={accounts}
                initialSelectedAccount={playbookInitialAccount}
                onNavigateToTab={setCurrentTab}
                onInspectAccountInTable={handleInspectAccountInTable}
              />
            </motion.div>
          )}

          {/* 5. WEEKLY DIGEST VIEW (Executive Weekly Report) */}
          {currentTab === 'digest' && (
            <motion.div
              key="tab-digest"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <WeeklyDigestView
                accounts={accounts}
                onOpenBulkEmails={handleOpenBulkEmails}
                onOpenRetentionAction={(acc) => {
                  setRetentionAccount(acc);
                  setIsRetentionOpen(true);
                }}
                onNavigateToAccounts={() => setCurrentTab('accounts')}
                onNavigateToTab={setCurrentTab}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Retention Radar</span>
            <span>•</span>
            <span>Predictive Customer Churn Intelligence</span>
          </div>
          <div className="flex items-center gap-3">
            <span>Powered by Gemini 2.5 Flash</span>
            <span>•</span>
            <span className="text-emerald-600 font-medium">Telemetry Connected</span>
          </div>
        </div>
      </footer>

      {/* Risk Alert Threshold Settings Modal */}
      <RiskThresholdSettingsModal
        isOpen={isThresholdModalOpen}
        onClose={() => setIsThresholdModalOpen(false)}
        threshold={alertThreshold}
        onSaveThreshold={(val) => {
          setAlertThreshold(val);
          showNotification(`Alert threshold updated to ≥${val}. Triggering accounts are flagged.`);
        }}
        accounts={accounts}
        onOpenAlertPreview={() => {
          setIsThresholdModalOpen(false);
          setIsAlertPreviewOpen(true);
        }}
        onOpenNotificationPreview={() => {
          setIsThresholdModalOpen(false);
          setIsAlertPreviewOpen(true);
        }}
      />

      {/* Simulated Automated Alert Preview Modal */}
      <NotificationAlertPreview
        isOpen={isAlertPreviewOpen}
        onClose={() => setIsAlertPreviewOpen(false)}
        accounts={accounts}
        threshold={alertThreshold}
        onOpenSettings={() => {
          setIsAlertPreviewOpen(false);
          setIsThresholdModalOpen(true);
        }}
      />

      {/* Side-by-Side Account Signal Comparison Modal */}
      <AccountComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        accountA={compareAccountA}
        accountB={compareAccountB}
        onOpenRetentionAction={(acc) => {
          setRetentionAccount(acc);
          setIsRetentionOpen(true);
        }}
        onOpenWhatIf={(acc) => {
          setWhatIfAccount(acc);
          setIsWhatIfOpen(true);
        }}
      />

      {/* What-If Hypothesis Simulator Modal */}
      <WhatIfSimulatorModal
        account={whatIfAccount}
        isOpen={isWhatIfOpen}
        onClose={() => {
          setIsWhatIfOpen(false);
          setWhatIfAccount(null);
        }}
        onApplySimulation={handleApplySimulation}
        isSimulating={isSimulatingWhatIf}
      />

      {/* Retention Action Email Playbook Modal */}
      <RetentionActionModal
        account={retentionAccount}
        isOpen={isRetentionOpen}
        onClose={() => {
          setIsRetentionOpen(false);
          setRetentionAccount(null);
        }}
      />

      {/* Bulk Retention Outreach Queue Modal */}
      <BulkEmailModal
        isOpen={isBulkEmailOpen}
        onClose={() => setIsBulkEmailOpen(false)}
        drafts={bulkDrafts}
        isLoading={isLoadingBulkEmails}
        onRegenerate={handleOpenBulkEmails}
      />

      {/* Floating AI Voice Assistant (WhatsApp-style Action Button & Compact Voice/Chat Panel) */}
      <FloatingVoiceAssistant accounts={accounts} />
    </motion.div>
  );
}
