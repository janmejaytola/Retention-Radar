import { CustomerAccount } from '../types';

export function exportAccountsToCSV(accounts: CustomerAccount[], filename?: string) {
  if (!accounts || accounts.length === 0) return;

  const headers = [
    'Account ID',
    'Account Name',
    'Industry',
    'Plan Tier',
    'MRR (USD)',
    'Churn Risk Score (0-100)',
    'Risk Category',
    'Data Confidence',
    'Missing Fields',
    'Usage Trend',
    'Usage Change (%)',
    'Active Seats',
    'Total Seats',
    'Support Tickets',
    'Urgent Tickets',
    'Last Login',
    'Last Login (Days Ago)',
    'Contract Renewal (Days)',
    'NPS Score',
    'AI Churn Explanation',
    'Recommended Retention Action',
    'Key Warning Factors',
  ];

  const escapeCSV = (str: string | number | undefined | null) => {
    if (str === undefined || str === null) return '""';
    const val = String(str).replace(/"/g, '""');
    return `"${val}"`;
  };

  const rows = accounts.map((acc) => [
    escapeCSV(acc.id),
    escapeCSV(acc.name),
    escapeCSV(acc.industry),
    escapeCSV(acc.planTier),
    escapeCSV(acc.mrr),
    escapeCSV(acc.riskScore),
    escapeCSV(acc.riskCategory),
    escapeCSV(acc.confidence || 'high'),
    escapeCSV(acc.missingFields?.join(', ') || 'None'),
    escapeCSV(acc.usageTrend),
    escapeCSV(`${acc.usageChangePercent > 0 ? '+' : ''}${acc.usageChangePercent}%`),
    escapeCSV(acc.activeSeats),
    escapeCSV(acc.totalSeats),
    escapeCSV(acc.supportTicketCount),
    escapeCSV(acc.urgentTickets),
    escapeCSV(acc.lastLogin),
    escapeCSV(acc.lastLoginDaysAgo),
    escapeCSV(acc.contractRenewalDays),
    escapeCSV(acc.npsScore ?? 'N/A'),
    escapeCSV(acc.explanation),
    escapeCSV(acc.recommendedAction),
    escapeCSV(acc.keyFactors?.join('; ') || ''),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', filename || `retention-radar-accounts-${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
