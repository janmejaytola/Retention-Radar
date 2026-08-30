import { PlaybookTemplate } from './types';

export const RETENTION_PLAYBOOKS: PlaybookTemplate[] = [
  {
    id: 'pb-emergency-executive-review',
    title: 'Emergency Executive Review',
    category: 'Executive',
    riskThreshold: 'Risk Score ≥ 75',
    urgency: 'Critical',
    description: 'High-touch C-level intervention protocol for high-value enterprise accounts nearing contract expiration with collapsed telemetry or sponsor turnover.',
    targetSymptoms: [
      'Active seat drop > 40%',
      'Renewal window within 60 days',
      'Unresolved Tier-1 escalations',
      'Dormant executive logins (>20 days)'
    ],
    steps: [
      { id: 1, task: 'Assemble 1-page executive telemetry briefing & root-cause summary', owner: 'Lead CSM & Solutions Architect', timeframe: 'Within 4 hours' },
      { id: 2, task: 'Reach out to executive sponsor via VP of Customer Success or CEO Office', owner: 'VP of Customer Success', timeframe: 'Within 12 hours' },
      { id: 3, task: 'Convene 20-minute alignment triage meeting with customer leadership', owner: 'Executive Sponsor & Lead CSM', timeframe: 'Within 48 hours' },
      { id: 4, task: 'Deliver immediate resolution guarantee & tailored renewal roadmap', owner: 'Product & Engineering Lead', timeframe: 'Within 5 business days' },
    ],
    emailSubjectTemplate: 'Executive Check-in & Priority Support Review — {{account_name}} & Platform Leadership',
    emailBodyTemplate: `Hi {{account_name}} Leadership Team,

I'm reaching out from our Executive Leadership and Customer Success team. We regularly audit enterprise account health and want to ensure {{account_name}} has our highest tier of architectural and engineering backing leading up to your upcoming contract milestone in {{renewal_days}} days.

We noticed several key friction points that we want to personally clear for your team:
• Action Item: {{recommended_action}}
• Direct escalation sprint to guarantee 100% resolution of open support items.
• A complimentary architecture review session with our Principal Solutions Architect to optimize workflow latency and seat adoption.

Could we schedule a focused 20-minute executive check-in this Thursday or Friday to ensure all blockers are eliminated?

Best regards,
Head of Customer Success & Operations`,
    outcomeMetrics: 'Target: Reduce churn probability below 40% and secure 12-month renewal commitment.',
  },
  {
    id: 'pb-usage-reengagement',
    title: 'Usage Re-engagement & Feature Adoption',
    category: 'Product Adoption',
    riskThreshold: 'Risk Score 40–74 (Declining/Flat Usage)',
    urgency: 'High',
    description: 'Proactive enablement playbook designed to reverse workflow stagnation, re-activate dormant seats, and train secondary teams on high-impact product features.',
    targetSymptoms: [
      'Decline in weekly active users (>20%)',
      'Unallocated or dormant enterprise licenses',
      'Low adoption of advanced automation/reporting tools',
      'No logins from power users in 14+ days'
    ],
    steps: [
      { id: 1, task: 'Audit team-level feature usage gaps vs high-performing cohort peers', owner: 'Customer Success Manager', timeframe: 'Day 1' },
      { id: 2, task: 'Deliver customized workflow templates & Loom walkthrough to team leads', owner: 'Product Specialist', timeframe: 'Day 2' },
      { id: 3, task: 'Host 30-minute interactive lunch-and-learn or departmental enablement workshop', owner: 'Customer Success Engineer', timeframe: 'Week 1' },
      { id: 4, task: 'Track 14-day post-workshop seat activation & trigger re-engagement surge', owner: 'Customer Success Manager', timeframe: 'Week 3' },
    ],
    emailSubjectTemplate: 'Unlocking higher team efficiency for {{account_name}} — Tailored Enablement & Resources',
    emailBodyTemplate: `Hi {{account_name}} Team,

I hope your week is off to a great start!

While analyzing how teams across your industry get the maximum leverage from their {{plan_tier}} tier, our analytics team identified opportunities to automate recurring bottlenecks for {{account_name}}.

Here is our proactive enablement plan for your team:
• {{recommended_action}}
• Tailored workflow recipes and pre-built templates matched directly to your current project goals.
• An optional 30-minute enablement session for your team leads with our senior workflow specialist.

Would you be open to a quick 15-minute walkthrough next Tuesday to review these custom templates?

Warm regards,
Customer Enablement Lead`,
    outcomeMetrics: 'Target: +35% increase in weekly active users and seat saturation across departments.',
  },
  {
    id: 'pb-renewal-risk-outreach',
    title: 'Renewal Risk Outreach & Commercial Alignment',
    category: 'Commercial & Renewal',
    riskThreshold: 'Renewal < 90 Days + Moderate/High Risk',
    urgency: 'High',
    description: 'Commercial mitigation strategy addressing budget constraints, procurement friction, and ROI justification before the contract renewal cutoff.',
    targetSymptoms: [
      'Renewal scheduled in < 90 days',
      'Billing inquiries or pricing tier pushback',
      'Pending procurement or legal review',
      'Budget constraints flagged by client champion'
    ],
    steps: [
      { id: 1, task: 'Generate comprehensive Annual ROI & Value Realization Report', owner: 'Account Executive & CSM', timeframe: 'Within 24 hours' },
      { id: 2, task: 'Schedule Commercial Check-in with Finance/Procurement Champion', owner: 'Account Executive', timeframe: 'Within 3 days' },
      { id: 3, task: 'Present flexible commercial terms (multi-year lock-in, phased seat scaling)', owner: 'VP of Commercial Sales', timeframe: 'Within 1 week' },
      { id: 4, task: 'Finalize renewal agreement with updated SLAs and service credits', owner: 'Legal & Deal Desk', timeframe: 'Prior to 30d renewal mark' },
    ],
    emailSubjectTemplate: 'Annual Value Summary & Upcoming Partnership Renewal — {{account_name}}',
    emailBodyTemplate: `Hi {{account_name}} Procurement & Team Leaders,

As we prepare for your upcoming {{plan_tier}} renewal milestone in {{renewal_days}} days, we've prepared a comprehensive Annual Value Report detailing the hours saved and system milestones delivered for {{account_name}} over the past year.

Key Next Steps for Seamless Continuity:
• Strategic Priority: {{recommended_action}}
• Review of your tailored Multi-Year Price Lock option to protect against inflation and budget fluctuations.
• Alignment on custom support SLAs and dedicated onboarding allocations for the coming cycle.

Let's schedule a brief 20-minute sync to review the Annual Value summary and finalize terms that fit your team's budget structure.

Best regards,
Account Director & Commercial Operations`,
    outcomeMetrics: 'Target: 100% contract renewal with 0% contraction and multi-year agreement incentives.',
  },
  {
    id: 'pb-technical-escalation-sprint',
    title: 'Technical Health Check & Escalation Resolution',
    category: 'Technical Health',
    riskThreshold: 'Open Urgent Tickets ≥ 2 or Repeated Outages',
    urgency: 'Critical',
    description: 'Fast-track engineering response to clear open support backlogs, fix API/webhook sync failures, and restore trust in system reliability.',
    targetSymptoms: [
      '2+ unresolved urgent support tickets',
      'Repeated webhook or sync failures in telemetry',
      'NPS rating ≤ 6 citing performance/stability',
      'Latency or reliability complaints'
    ],
    steps: [
      { id: 1, task: 'Assign Tier-3 dedicated solutions engineer to conduct code/API audit', owner: 'Staff Solutions Architect', timeframe: 'Within 2 hours' },
      { id: 2, task: 'Open dedicated private Slack/Teams bridge with client dev leads', owner: 'Customer Support Lead', timeframe: 'Within 4 hours' },
      { id: 3, task: 'Deploy hotfix / workaround for all outstanding blocker tickets', owner: 'Engineering Core Team', timeframe: 'Within 24 hours' },
      { id: 4, task: 'Publish post-mortem & system health score guarantee report', owner: 'Head of Engineering & Lead CSM', timeframe: 'Day 3' },
    ],
    emailSubjectTemplate: 'Urgent: Dedicated Engineering Sprint & Support Clearance — {{account_name}}',
    emailBodyTemplate: `Hi {{account_name}} Engineering Team,

We want to reach out proactively regarding the recent support tickets and integration inquiries logged by your developers. System reliability is our highest priority, and we are initiating a dedicated engineering sprint specifically for {{account_name}}.

Here is our immediate intervention plan:
• {{recommended_action}}
• Direct pairing session with our Staff Solutions Architect to resolve all open ticket escalations.
• Establishing a dedicated real-time collaboration channel between our engineering leads and your team.

We are ready to jump on a bridge as soon as today to inspect and resolve these items.

Sincerely,
Head of Technical Support & Solutions Engineering`,
    outcomeMetrics: 'Target: 100% ticket resolution in < 24h, CSAT score restore to ≥ 9/10.',
  },
  {
    id: 'pb-sponsor-turnover',
    title: 'Executive Sponsor Turnover Protocol',
    category: 'Executive',
    riskThreshold: 'Champion Left / POC Reorganization',
    urgency: 'High',
    description: 'Rapid re-onboarding protocol when the primary champion or executive sponsor leaves the client company or changes departments.',
    targetSymptoms: [
      'Email bounce from previous primary champion',
      'New admin user added without formal introduction',
      'Sudden drop in communication responsiveness',
      'Organizational restructuring announced'
    ],
    steps: [
      { id: 1, task: 'Identify incoming stakeholders & decision makers via LinkedIn/org chart', owner: 'Customer Success Manager', timeframe: 'Day 1' },
      { id: 2, task: 'Send Welcome & Value Briefing packet to the newly appointed leader', owner: 'Lead CSM & VP of Success', timeframe: 'Day 2' },
      { id: 3, task: 'Host 30-minute Executive Onboarding & Strategic Goals alignment call', owner: 'Customer Success Director', timeframe: 'Week 1' },
      { id: 4, task: 'Establish mutual success plan for the upcoming quarter', owner: 'Customer Success Manager', timeframe: 'Week 2' },
    ],
    emailSubjectTemplate: 'Welcome & Executive Partnership Introduction — {{account_name}} & Platform Team',
    emailBodyTemplate: `Hi {{account_name}} Leadership,

Congratulations on the recent team updates and strategic initiatives at {{account_name}}! 

We want to ensure your new leadership and project managers have complete continuity and dedicated strategic backing for your {{plan_tier}} deployment.

Our Recommended Onboarding Plan:
• {{recommended_action}}
• Executive briefing summarizing how {{account_name}} currently utilizes the platform and active roadmap milestones.
• VIP onboarding pass for all new team leads with direct access to our solutions team.

We would love to schedule a brief 20-minute welcome sync to introduce your dedicated support team and align on your key priorities for the quarter.

Best regards,
Director of Customer Success`,
    outcomeMetrics: 'Target: Establish validated new executive sponsor and approved Quarterly Success Plan.',
  },
  {
    id: 'pb-seat-contraction-mitigation',
    title: 'Seat Contraction & Downsizing Mitigation',
    category: 'Commercial & Renewal',
    riskThreshold: 'Seat Utilization < 40%',
    urgency: 'Medium',
    description: 'Intervention to reallocate unassigned licenses to adjacent departments or restructure packaging before formal downgrade requests occur.',
    targetSymptoms: [
      'Active seat count < 50% of purchased licenses',
      'Requests for single-user license cancellations',
      'Department layoffs or restructuring in news',
      'Low usage concentration in a single team'
    ],
    steps: [
      { id: 1, task: 'Analyze license allocation by department to identify inactive clusters', owner: 'Customer Success Analyst', timeframe: 'Day 1' },
      { id: 2, task: 'Draft cross-department expansion proposal for adjacent business units', owner: 'Customer Success Manager', timeframe: 'Day 3' },
      { id: 3, task: 'Offer flexible license transfer pass to new teams (e.g. Marketing, Ops)', owner: 'Account Executive', timeframe: 'Week 1' },
      { id: 4, task: 'Re-align tier pricing to protect total MRR while maximizing adoption', owner: 'Deal Desk & Account Executive', timeframe: 'Week 2' },
    ],
    emailSubjectTemplate: 'Optimizing your license allocation & departmental expansion — {{account_name}}',
    emailBodyTemplate: `Hi {{account_name}} Team,

During our regular license utilization review, we noticed that {{account_name}} currently has unassigned licenses in your {{plan_tier}} subscription that could be deployed to accelerate workflows in your adjacent teams.

Our Proposed Optimization:
• {{recommended_action}}
• Complimentary license re-allocation to other departments (Marketing, Data, Logistics) at no additional charge.
• Department-specific quickstart guides to bring secondary teams up to speed in under 24 hours.

Let's connect for 15 minutes to ensure {{account_name}} is extracting the full ROI from your current license capacity.

Best regards,
Customer Success & License Optimization Team`,
    outcomeMetrics: 'Target: Maintain >90% MRR retention through cross-department license redeployment.',
  }
];
