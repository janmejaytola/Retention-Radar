import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { INITIAL_MOCK_ACCOUNTS } from "./src/mockData";
import { CustomerAccount } from "./src/types";

let accountsStore: CustomerAccount[] = JSON.parse(JSON.stringify(INITIAL_MOCK_ACCOUNTS));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Using intelligent heuristic baseline until configured.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function calculateCategory(score: number): 'high' | 'medium' | 'low' {
  if (score >= 65) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

function heuristicAnalysis(acc: CustomerAccount): {
  riskScore: number;
  explanation: string;
  recommendedAction: string;
  keyFactors: string[];
} {
  let score = 20;
  const factors: string[] = [];

  if (acc.usageTrend === 'declining') {
    score += 35;
    factors.push(`Usage trend declining (${acc.usageChangePercent}%)`);
  } else if (acc.usageTrend === 'flat') {
    score += 15;
    factors.push('Usage activity is flat');
  } else {
    score -= 10;
    factors.push(`Healthy usage expansion (+${Math.abs(acc.usageChangePercent)}%)`);
  }

  if (acc.lastLoginDaysAgo >= 30) {
    score += 30;
    factors.push(`${acc.lastLoginDaysAgo} days since last admin login`);
  } else if (acc.lastLoginDaysAgo >= 14) {
    score += 18;
    factors.push(`${acc.lastLoginDaysAgo} days since last login`);
  } else if (acc.lastLoginDaysAgo >= 7) {
    score += 8;
  }

  if (acc.urgentTickets >= 3) {
    score += 25;
    factors.push(`${acc.urgentTickets} critical urgent support tickets unresolved`);
  } else if (acc.supportTicketCount >= 8) {
    score += 18;
    factors.push(`High support ticket volume (${acc.supportTicketCount} tickets)`);
  } else if (acc.supportTicketCount >= 4) {
    score += 10;
  }

  if (acc.contractRenewalDays <= 30 && score >= 50) {
    score += 12;
    factors.push(`Contract renewal deadline approaching in ${acc.contractRenewalDays} days`);
  }

  if (acc.npsScore && acc.npsScore <= 4) {
    score += 15;
    factors.push(`Low customer satisfaction NPS score (${acc.npsScore}/10)`);
  }

  score = Math.max(5, Math.min(98, score));

  let explanation = '';
  let action = '';

  if (score >= 65) {
    explanation = `${acc.name} is experiencing severe retention risks driven by ${acc.usageTrend} usage and ${acc.lastLoginDaysAgo > 10 ? `${acc.lastLoginDaysAgo} days without active logins` : 'escalating support friction'}. Imminent renewal within ${acc.contractRenewalDays} days compounds the danger of account loss.`;
    action = `Schedule an urgent executive check-in with the primary stakeholder and assign a dedicated engineer to resolve open support tickets immediately.`;
  } else if (score >= 35) {
    explanation = `${acc.name} shows moderate engagement signals with ${acc.usageTrend} usage trend and ${acc.supportTicketCount} logged support requests. While not in critical churn, lack of deeper adoption leaves the account vulnerable.`;
    action = `Conduct a workflow optimization session and share advanced template libraries to drive broader seat adoption.`;
  } else {
    explanation = `${acc.name} maintains healthy day-to-day platform engagement with a growing usage profile and positive sentiment. The account exhibits robust stickiness and minimal churn risk.`;
    action = `Reach out to propose early contract renewal terms with volume expansion pricing or invite them to a customer advisory board.`;
  }

  return {
    riskScore: score,
    explanation,
    recommendedAction: action,
    keyFactors: factors.length > 0 ? factors : ['Stable engagement across team members']
  };
}

async function analyzeAccountWithGemini(acc: CustomerAccount, ai: GoogleGenAI) {
  const prompt = `Analyze this B2B customer account and determine its churn risk score (0-100, where 0 is zero risk and 100 is definite churn), a 2-sentence plain-English explanation of the main warning signs, and exactly one concrete, high-impact recommended retention action for the customer success team.

Account Details:
- Name: ${acc.name}
- Industry: ${acc.industry}
- Plan Tier: ${acc.planTier}
- Monthly Recurring Revenue (MRR): $${acc.mrr}
- Contract Renewal in: ${acc.contractRenewalDays} days
- Last Admin/Team Login: ${acc.lastLogin} (${acc.lastLoginDaysAgo} days ago)
- Support Ticket Count: ${acc.supportTicketCount} total (${acc.urgentTickets} urgent/critical)
- Usage Trend: ${acc.usageTrend} (${acc.usageChangePercent > 0 ? '+' : ''}${acc.usageChangePercent}% change)
- Active Seats: ${acc.activeSeats} / ${acc.totalSeats} seats
- NPS Sentiment Score: ${acc.npsScore ?? 'N/A'}/10

Respond strictly in JSON according to the schema.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite B2B Customer Success & Churn Prediction AI engine. Evaluate account health metrics strictly, objectively, and accurately. Highlight critical churn indicators such as inactive logins, dropping usage trends, open critical support tickets, and imminent renewal deadlines. The explanation must be exactly 2 sentences in clear, professional plain English. The recommended action must be one practical, high-impact retention step.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: {
              type: Type.INTEGER,
              description: "Churn risk score between 0 and 100 (high risk > 65, medium risk 35-65, low risk < 35)."
            },
            explanation: {
              type: Type.STRING,
              description: "Exactly two sentences in plain English explaining the primary warning signs or health reasons."
            },
            recommendedAction: {
              type: Type.STRING,
              description: "One single recommended, actionable retention intervention for the customer success team."
            },
            keyFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 2-4 concise bullet points of key warning factors or health signals."
            }
          },
          required: ["riskScore", "explanation", "recommendedAction", "keyFactors"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const riskScore = typeof parsed.riskScore === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.riskScore))) : 50;

    return {
      riskScore,
      riskCategory: calculateCategory(riskScore),
      explanation: parsed.explanation || "Account analysis completed based on current telemetry metrics and engagement signals.",
      recommendedAction: parsed.recommendedAction || "Schedule a quarterly review call to verify customer satisfaction.",
      keyFactors: Array.isArray(parsed.keyFactors) && parsed.keyFactors.length > 0 ? parsed.keyFactors : ["Active telemetry analyzed"]
    };
  } catch (err: any) {
    console.warn(`Gemini analysis transient issue for ${acc.name} (heuristic fallback used):`, err?.message || err);
    const fallback = heuristicAnalysis(acc);
    return {
      riskScore: fallback.riskScore,
      riskCategory: calculateCategory(fallback.riskScore),
      explanation: fallback.explanation,
      recommendedAction: fallback.recommendedAction,
      keyFactors: fallback.keyFactors
    };
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Cached executive summary to prevent quota burn on rapid reloads
  let executiveSummaryCache: {
    summary: string;
    worseningCount: number;
    criticalCount: number;
    totalMrrAtRisk: number;
    model: string;
    timestamp: number;
  } | null = null;

  // Invalidate cache when accounts are updated
  const invalidateSummaryCache = () => {
    executiveSummaryCache = null;
  };

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", model: "gemini-2.5-flash", hasApiKey: !!process.env.GEMINI_API_KEY });
  });

  // GET all accounts
  app.get("/api/accounts", (_req, res) => {
    // Sort by risk score, highest first by default
    const sorted = [...accountsStore].sort((a, b) => b.riskScore - a.riskScore);
    res.json({ accounts: sorted, hasApiKey: !!process.env.GEMINI_API_KEY });
  });

  // POST analyze a single account
  app.post("/api/analyze-account", async (req, res) => {
    const { accountId, accountData } = req.body;
    let target = accountsStore.find(a => a.id === accountId) || accountData;

    if (!target) {
      return res.status(404).json({ error: "Account not found" });
    }

    const ai = getGeminiClient();
    let result;
    if (ai) {
      result = await analyzeAccountWithGemini(target, ai);
    } else {
      const fallback = heuristicAnalysis(target);
      result = {
        riskScore: fallback.riskScore,
        riskCategory: calculateCategory(fallback.riskScore),
        explanation: fallback.explanation,
        recommendedAction: fallback.recommendedAction,
        keyFactors: fallback.keyFactors
      };
    }

    // Update in store if exists
    const idx = accountsStore.findIndex(a => a.id === target.id);
    if (idx !== -1) {
      accountsStore[idx] = {
        ...accountsStore[idx],
        ...result,
        lastAnalyzedAt: new Date().toISOString()
      };
      target = accountsStore[idx];
    }

    res.json({ account: target, analysis: result, liveAI: !!ai });
  });

  // POST batch analyze all accounts using Gemini
  app.post("/api/analyze-all", async (_req, res) => {
    const ai = getGeminiClient();
    
    if (!ai) {
      // Perform intelligent heuristic analysis for each
      accountsStore = accountsStore.map(acc => {
        const fallback = heuristicAnalysis(acc);
        return {
          ...acc,
          riskScore: fallback.riskScore,
          riskCategory: calculateCategory(fallback.riskScore),
          explanation: fallback.explanation,
          recommendedAction: fallback.recommendedAction,
          keyFactors: fallback.keyFactors,
          lastAnalyzedAt: new Date().toISOString()
        };
      });
      accountsStore.sort((a, b) => b.riskScore - a.riskScore);
      return res.json({ accounts: accountsStore, liveAI: false });
    }

    // With Gemini API, batch analyze
    try {
      const batchPayload = accountsStore.map(a => ({
        id: a.id,
        name: a.name,
        industry: a.industry,
        planTier: a.planTier,
        mrr: a.mrr,
        contractRenewalDays: a.contractRenewalDays,
        lastLogin: a.lastLogin,
        lastLoginDaysAgo: a.lastLoginDaysAgo,
        supportTicketCount: a.supportTicketCount,
        urgentTickets: a.urgentTickets,
        usageTrend: a.usageTrend,
        usageChangePercent: a.usageChangePercent,
        activeSeats: a.activeSeats,
        totalSeats: a.totalSeats,
        npsScore: a.npsScore
      }));

      const prompt = `Analyze each of the following ${batchPayload.length} B2B SaaS customer accounts for churn risk.
For EVERY account:
1. Generate a churn risk score from 0 to 100 (where 0 is completely safe and 100 is imminent churn).
2. Generate a 2-sentence plain-English explanation of the primary warning signs and account health status.
3. Generate exactly one concrete, high-impact recommended retention action for the customer success team.
4. Generate 2 to 4 concise bullet points of key warning factors or positive indicators.

Account Data:
${JSON.stringify(batchPayload, null, 2)}

Return a JSON array with analysis for each account, matching by their id.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert customer retention and churn intelligence AI. Output rigorous, high-precision risk scores and practical retention actions. For accounts with declining usage, open urgent tickets, or long periods without logins, assign high risk scores (>65). For growing accounts with high engagement and few tickets, assign low risk scores (<35). The explanation MUST be exactly 2 clear plain-English sentences.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                riskScore: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                recommendedAction: { type: Type.STRING },
                keyFactors: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["id", "riskScore", "explanation", "recommendedAction", "keyFactors"]
            }
          }
        }
      });

      const parsedArray = JSON.parse(response.text || "[]");
      const resultMap = new Map(parsedArray.map((item: any) => [item.id, item]));

      accountsStore = accountsStore.map(acc => {
        const item: any = resultMap.get(acc.id);
        if (item && typeof item.riskScore === 'number') {
          const score = Math.max(0, Math.min(100, Math.round(item.riskScore)));
          return {
            ...acc,
            riskScore: score,
            riskCategory: calculateCategory(score),
            explanation: item.explanation || acc.explanation,
            recommendedAction: item.recommendedAction || acc.recommendedAction,
            keyFactors: Array.isArray(item.keyFactors) && item.keyFactors.length > 0 ? item.keyFactors : acc.keyFactors,
            lastAnalyzedAt: new Date().toISOString()
          };
        }
        return acc;
      });

      accountsStore.sort((a, b) => b.riskScore - a.riskScore);
      invalidateSummaryCache();
      res.json({ accounts: accountsStore, liveAI: true });
    } catch (err: any) {
      console.warn("Batch Gemini analysis transient error (heuristic fallback used):", err?.message || err);
      // Fallback
      accountsStore = accountsStore.map(acc => {
        const fallback = heuristicAnalysis(acc);
        return {
          ...acc,
          riskScore: fallback.riskScore,
          riskCategory: calculateCategory(fallback.riskScore),
          explanation: fallback.explanation,
          recommendedAction: fallback.recommendedAction,
          keyFactors: fallback.keyFactors,
          lastAnalyzedAt: new Date().toISOString()
        };
      });
      accountsStore.sort((a, b) => b.riskScore - a.riskScore);
      invalidateSummaryCache();
      res.json({ accounts: accountsStore, liveAI: false, fallback: true });
    }
  });

function generateRuleEngineAnswer(question: string, accounts: CustomerAccount[]): string {
  const qLower = question.toLowerCase().trim();

  // 1. Meta / Identity / Capabilities questions
  if (
    qLower === 'who are you' ||
    qLower.startsWith('who are you') ||
    qLower.includes('what are you') ||
    qLower.includes('what can you do') ||
    qLower.includes('how do you work') ||
    qLower.includes('tell me about yourself') ||
    qLower.includes('introduce yourself') ||
    qLower.includes('help me') ||
    qLower === 'help' ||
    qLower === 'hello' ||
    qLower === 'hi' ||
    qLower.startsWith('hi ') ||
    qLower.startsWith('hello ')
  ) {
    if (qLower === 'hello' || qLower === 'hi' || qLower.startsWith('hi ') || qLower.startsWith('hello ')) {
      return `Hello! I'm the **Retention Radar Voice Copilot**. Ask me about account health, churn risk, high-priority accounts, or specific customers.`;
    }
    return `I'm the **Retention Radar Voice Copilot** — an AI assistant designed to monitor customer retention, churn risk, and contract renewals across your portfolio. You can ask me about overall risk metrics, which accounts need attention today, or specific customer deep dives (e.g. *"Summarize Apex Global Logistics"*).`;
  }

  // 2. Account-specific query matching
  const matchedAccount = accounts.find((a) => {
    const nameLower = a.name.toLowerCase();
    const parts = nameLower.split(' ').filter(p => p.length > 3);
    return qLower.includes(nameLower) || parts.some(p => qLower.includes(p));
  });

  if (matchedAccount) {
    const seatRatio = Math.round((matchedAccount.activeSeats / matchedAccount.totalSeats) * 100);
    return `**${matchedAccount.name}** is currently at a **${matchedAccount.riskScore}/100 Risk Score** (${matchedAccount.riskCategory.toUpperCase()} RISK, ${matchedAccount.planTier} tier, $${matchedAccount.mrr.toLocaleString()}/mo MRR).\n\n` +
      `• **Usage & Engagement**: ${matchedAccount.usageTrend.toUpperCase()} (${matchedAccount.usageChangePercent > 0 ? '+' : ''}${matchedAccount.usageChangePercent}% shift), with ${matchedAccount.activeSeats}/${matchedAccount.totalSeats} seats active (${seatRatio}% utilization). Last login was ${matchedAccount.lastLogin} (${matchedAccount.lastLoginDaysAgo} days ago).\n` +
      `• **Support Friction**: ${matchedAccount.supportTicketCount} total tickets logged (${matchedAccount.urgentTickets} critical/urgent escalations).\n` +
      `• **Contract Timeline**: Renewal in **${matchedAccount.contractRenewalDays} days**.\n` +
      `• **Key Warning**: ${matchedAccount.explanation}\n\n` +
      `**Recommended CS Action**: ${matchedAccount.recommendedAction}`;
  }

  // 3. Critical accounts / attention today / high risk
  if (
    qLower.includes('attention') ||
    qLower.includes('today') ||
    qLower.includes('critical') ||
    qLower.includes('high risk') ||
    qLower.includes('high-risk') ||
    qLower.includes('churn') ||
    qLower.includes('danger') ||
    qLower.includes('priority') ||
    qLower.includes('worst') ||
    qLower.includes('at risk') ||
    qLower.includes('at-risk')
  ) {
    const highRisk = [...accounts].filter((a) => a.riskScore >= 65).sort((a, b) => b.riskScore - a.riskScore);
    const totalMrrAtRisk = highRisk.reduce((sum, a) => sum + a.mrr, 0);
    const topAccountsList = highRisk
      .slice(0, 4)
      .map(
        (a, i) =>
          `${i + 1}. **${a.name}** (Risk: **${a.riskScore}/100**, $${a.mrr.toLocaleString()}/mo, Renewal in ${a.contractRenewalDays}d) — ${a.urgentTickets > 0 ? `${a.urgentTickets} urgent tickets` : `${a.lastLoginDaysAgo}d inactive`}, usage ${a.usageTrend}`
      )
      .join('\n');

    return `Currently, **${highRisk.length} accounts** require urgent customer success intervention, representing **$${totalMrrAtRisk.toLocaleString()}/mo in endangered MRR**:\n\n${topAccountsList}\n\n**Immediate Playbook**: Convene an emergency triage call with the primary executive sponsor for the top accounts and assign dedicated technical support to clear urgent ticket blockers before renewal decision windows close.`;
  }

  // 4. MRR / Financial Exposure
  if (
    qLower.includes('mrr') ||
    qLower.includes('revenue') ||
    qLower.includes('dollar') ||
    qLower.includes('financial') ||
    qLower.includes('worth') ||
    qLower.includes('cost')
  ) {
    const totalMrr = accounts.reduce((sum, a) => sum + a.mrr, 0);
    const criticalMrr = accounts.filter((a) => a.riskScore >= 65).reduce((sum, a) => sum + a.mrr, 0);
    const mediumMrr = accounts.filter((a) => a.riskScore >= 35 && a.riskScore < 65).reduce((sum, a) => sum + a.mrr, 0);
    const healthyMrr = accounts.filter((a) => a.riskScore < 35).reduce((sum, a) => sum + a.mrr, 0);

    return `**Portfolio Revenue Risk Breakdown** (Total Portfolio: **$${totalMrr.toLocaleString()}/mo MRR** across ${accounts.length} accounts):\n\n` +
      `• **Critical At-Risk MRR (Score ≥ 65)**: **$${criticalMrr.toLocaleString()}/mo** (${Math.round((criticalMrr / totalMrr) * 100)}% of portfolio revenue)\n` +
      `• **Moderate Vulnerability MRR (Score 35–64)**: **$${mediumMrr.toLocaleString()}/mo** (${Math.round((mediumMrr / totalMrr) * 100)}%)\n` +
      `• **Healthy & Stable MRR (Score < 35)**: **$${healthyMrr.toLocaleString()}/mo** (${Math.round((healthyMrr / totalMrr) * 100)}%)\n\n` +
      `Focusing proactive retention workflows on the top 4 critical accounts can protect up to $${criticalMrr.toLocaleString()} in recurring monthly revenue.`;
  }

  // 5. Renewal Deadlines
  if (
    qLower.includes('renewal') ||
    qLower.includes('expir') ||
    qLower.includes('contract') ||
    qLower.includes('deadline') ||
    qLower.includes('quarter')
  ) {
    const renewingSoon = [...accounts]
      .filter((a) => a.contractRenewalDays <= 60)
      .sort((a, b) => a.contractRenewalDays - b.contractRenewalDays);
    const criticalRenewals = renewingSoon.filter((a) => a.riskScore >= 65);

    const list = renewingSoon
      .map(
        (a) =>
          `• **${a.name}**: Renewal in **${a.contractRenewalDays} days** (Risk: ${a.riskScore}/100, $${a.mrr.toLocaleString()}/mo, Plan: ${a.planTier})`
      )
      .join('\n');

    return `There are **${renewingSoon.length} customer contracts** expiring in the next 60 days (**${criticalRenewals.length} in critical risk status**):\n\n${list}\n\n**Action Recommendation**: Initiate 60-day renewal cadence reviews immediately for high-risk accounts to resolve outstanding issues before formal negotiations start.`;
  }

  // 6. Support Tickets / Escalations
  if (
    qLower.includes('ticket') ||
    qLower.includes('support') ||
    qLower.includes('escalat') ||
    qLower.includes('bug') ||
    qLower.includes('issue')
  ) {
    const ticketHeavy = [...accounts]
      .filter((a) => a.supportTicketCount >= 4 || a.urgentTickets >= 1)
      .sort((a, b) => b.urgentTickets - a.urgentTickets || b.supportTicketCount - a.supportTicketCount);

    const list = ticketHeavy
      .slice(0, 5)
      .map(
        (a) =>
          `• **${a.name}**: ${a.urgentTickets} urgent / ${a.supportTicketCount} total tickets (Risk Score: ${a.riskScore}/100, ${a.planTier})`
      )
      .join('\n');

    return `**Top Accounts with Support Friction & Blockers**:\n\n${list}\n\n**Action Plan**: Deploy engineering leads to perform technical unblocking sprints on accounts with open urgent tickets.`;
  }

  // 7. Usage Trends / Seat Utilization
  if (
    qLower.includes('usage') ||
    qLower.includes('seat') ||
    qLower.includes('utiliz') ||
    qLower.includes('adopt') ||
    qLower.includes('declin') ||
    qLower.includes('drop')
  ) {
    const declining = accounts.filter((a) => a.usageTrend === 'declining');
    const list = declining
      .slice(0, 5)
      .map(
        (a) =>
          `• **${a.name}**: ${a.usageChangePercent}% usage decline, ${a.activeSeats}/${a.totalSeats} seats active (${Math.round((a.activeSeats / a.totalSeats) * 100)}% utilization)`
      )
      .join('\n');

    return `**${declining.length} accounts** show contracting telemetry and dropping seat utilization:\n\n${list}\n\n**Action Plan**: Trigger automated product re-engagement campaigns and schedule interactive customer success training webinars.`;
  }

  // 8. Healthy / Expansion / Upsell
  if (
    qLower.includes('healthy') ||
    qLower.includes('best') ||
    qLower.includes('expansion') ||
    qLower.includes('upsell') ||
    qLower.includes('promoter') ||
    qLower.includes('safe') ||
    qLower.includes('growth')
  ) {
    const healthy = accounts
      .filter((a) => a.riskScore < 35)
      .sort((a, b) => a.riskScore - b.riskScore);

    const list = healthy
      .slice(0, 4)
      .map(
        (a) =>
          `• **${a.name}** (Risk: ${a.riskScore}/100, $${a.mrr.toLocaleString()}/mo): ${a.activeSeats}/${a.totalSeats} seats (${Math.round((a.activeSeats / a.totalSeats) * 100)}% utilized), usage +${Math.abs(a.usageChangePercent)}%`
      )
      .join('\n');

    return `**Top Healthy & Expansion-Ready Accounts**:\n\n${list}\n\n**Opportunity**: These accounts exhibit strong product-market fit, high NPS, and near-maximum seat saturation. They are ideal candidates for seat expansion or multi-year contract renewals.`;
  }

  // 9. General Question Fallback
  return `I'm your Retention Radar Voice Copilot. You can ask me about customer risk scores, accounts needing attention today, renewal timelines, MRR exposure, or summaries of specific accounts like Apex Global Logistics.`;
}

function buildCopilotDatasetContext(accounts: CustomerAccount[]) {
  // Sort accounts by risk score descending so highest risk accounts are at the top
  const sortedAccounts = [...accounts].sort((a, b) => b.riskScore - a.riskScore);
  const totalMrr = sortedAccounts.reduce((sum, a) => sum + a.mrr, 0);
  const criticalAccounts = sortedAccounts.filter(a => a.riskScore >= 65);
  const totalCriticalMrr = criticalAccounts.reduce((sum, a) => sum + a.mrr, 0);
  const mediumAccounts = sortedAccounts.filter(a => a.riskScore >= 35 && a.riskScore < 65);
  const totalMediumMrr = mediumAccounts.reduce((sum, a) => sum + a.mrr, 0);
  const lowRiskAccounts = sortedAccounts.filter(a => a.riskScore < 35);
  const totalLowRiskMrr = lowRiskAccounts.reduce((sum, a) => sum + a.mrr, 0);

  const formattedAccounts = sortedAccounts.map((a, idx) => {
    const seatUtil = Math.round((a.activeSeats / a.totalSeats) * 100);
    return `${idx + 1}. Account: "${a.name}"
   - Risk Score: ${a.riskScore}/100 (${a.riskCategory.toUpperCase()} RISK)
   - MRR: $${a.mrr.toLocaleString()}/mo | Plan Tier: ${a.planTier}
   - Renewal Deadline: in ${a.contractRenewalDays} days | Last Login: ${a.lastLoginDaysAgo} days ago (${a.lastLogin})
   - Support Tickets: ${a.supportTicketCount} total (${a.urgentTickets} urgent/critical)
   - Usage Trend: ${a.usageTrend} (${a.usageChangePercent > 0 ? '+' : ''}${a.usageChangePercent}%)
   - Seats: ${a.activeSeats}/${a.totalSeats} active seats (${seatUtil}% utilization)
   - NPS Score: ${a.npsScore !== undefined ? `${a.npsScore}/10` : 'N/A'}
   - Risk Diagnosis: ${a.explanation}
   - Recommended Action: ${a.recommendedAction}`;
  }).join('\n\n');

  return {
    sortedAccounts,
    totalAccounts: sortedAccounts.length,
    totalMrr,
    criticalAccounts,
    totalCriticalMrr,
    mediumAccounts,
    totalMediumMrr,
    lowRiskAccounts,
    totalLowRiskMrr,
    formattedAccounts
  };
}

  // POST SSE streaming for natural language question about retention radar telemetry
  app.post("/api/ask-radar/stream", async (req, res) => {
    const { question, history, spokenMode, accounts: clientAccounts } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: "Question parameter is required." });
    }

    const currentAccounts: CustomerAccount[] =
      Array.isArray(clientAccounts) && clientAccounts.length > 0
        ? clientAccounts
        : accountsStore;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    if (res.flushHeaders) res.flushHeaders();

    const sendEvent = (type: string, payload: any) => {
      res.write(`event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    const ai = getGeminiClient();
    const dataContext = buildCopilotDatasetContext(currentAccounts);

    if (!ai) {
      const fallback = generateRuleEngineAnswer(question, currentAccounts);
      sendEvent("start", { model: "radar-rule-engine", liveAI: false });
      const words = fallback.split(" ");
      for (let i = 0; i < words.length; i += 3) {
        const chunk = words.slice(i, i + 3).join(" ") + (i + 3 < words.length ? " " : "");
        sendEvent("chunk", { text: chunk });
        await new Promise(r => setTimeout(r, 20));
      }
      sendEvent("done", { fullText: fallback, model: "radar-rule-engine" });
      return res.end();
    }

    try {
      sendEvent("start", { model: "gemini-2.5-flash", liveAI: true });

      const historyContext = Array.isArray(history) && history.length > 0
        ? `Recent Conversation Context:\n${history.slice(-4).map((h: { role: string; text: string }) => `${h.role === 'user' ? 'User' : 'Copilot'}: ${h.text}`).join('\n')}\n\n`
        : '';

      const prompt = `You are the Retention Radar Voice Copilot, an AI assistant for B2B Customer Success and Revenue Retention teams.

Account Telemetry Dataset (${dataContext.totalAccounts} total accounts in portfolio):
${dataContext.formattedAccounts}

Portfolio Summary Metrics:
- Total Portfolio MRR: $${dataContext.totalMrr.toLocaleString()}/mo across ${dataContext.totalAccounts} accounts
- Critical Risk Accounts (Score ≥ 65): ${dataContext.criticalAccounts.length} accounts (${dataContext.criticalAccounts.map(a => `${a.name}: ${a.riskScore}/100, $${a.mrr.toLocaleString()}/mo, Renewal in ${a.contractRenewalDays}d, ${a.urgentTickets} urgent tickets, usage ${a.usageTrend} ${a.usageChangePercent}%`).join('; ')})
- Total At-Risk Critical MRR: $${dataContext.totalCriticalMrr.toLocaleString()}/mo
- Moderate Risk Accounts (Score 35–64): ${dataContext.mediumAccounts.length} accounts ($${dataContext.totalMediumMrr.toLocaleString()}/mo)
- Healthy Accounts (Score < 35): ${dataContext.lowRiskAccounts.length} accounts ($${dataContext.totalLowRiskMrr.toLocaleString()}/mo)

${historyContext}User Query: "${question}"

Instructions:
1. First, understand the intent of the User Query:
   - If the user asks a general or meta question (e.g. "who are you", "what can you do", "introduce yourself", "how can you help"):
     Respond with a friendly, concise description of your capabilities as the Retention Radar Voice Copilot (e.g. "I'm the Retention Radar Voice Copilot. You can ask me about account health, churn risk, high-priority accounts needing attention, or specific customer deep dives like Apex Global Logistics."). Do NOT dump the portfolio summary unless requested.
   - If the user asks about specific accounts (e.g. "summarize Apex Global Logistics", "tell me about Novaware"):
     Focus solely on that specific account: its risk score, risk factors, renewal window, MRR, ticket blockers, and recommended CS action.
   - If the user asks which accounts need attention today or asks about critical churn risks / danger:
     List the top high-risk accounts requiring immediate intervention (e.g. Apex Global Logistics, Novaware Software, OmniStack Financial, Vanguard Health Tech) with their exact risk scores, renewal timelines, MRR, and urgent tickets.
   - If the user asks about revenue, renewals, tickets, usage, or expansion:
     Answer specifically regarding that topic using exact numbers from the telemetry dataset.
2. Only return account-specific data when the question actually relates to accounts, customers, or risk.
3. Use exact real values from the telemetry dataset. Do not make up or hallucinate figures.
4. Keep the response concise, clear, and high-impact (2-3 short paragraphs or clean bullet points).
${spokenMode ? '5. Format cleanly for natural spoken audio playback without awkward markdown symbols.' : ''}`;

      const responseStream = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Retention Radar Voice Copilot. Always answer the user's specific question directly. If asked general or identity questions like 'who are you', introduce yourself concisely without dumping portfolio risk data. Only provide account telemetry details when relevant to the user's question.",
          maxOutputTokens: 400,
        }
      });

      let fullText = "";
      for await (const chunk of responseStream) {
        const chunkText = chunk.text || "";
        if (chunkText) {
          fullText += chunkText;
          sendEvent("chunk", { text: chunkText });
        }
      }

      sendEvent("done", { fullText, model: "gemini-2.5-flash" });
      res.end();
    } catch (err: any) {
      console.warn("Streaming Gemini transient issue (heuristic fallback used):", err?.status || err?.message || "fallback");
      const fallback = generateRuleEngineAnswer(question, currentAccounts);
      const words = fallback.split(" ");
      for (let i = 0; i < words.length; i += 3) {
        const chunk = words.slice(i, i + 3).join(" ") + (i + 3 < words.length ? " " : "");
        sendEvent("chunk", { text: chunk });
        await new Promise(r => setTimeout(r, 15));
      }
      sendEvent("done", { fullText: fallback, model: "radar-rule-engine", fallback: true });
      res.end();
    }
  });

  // POST ask natural language question about retention radar telemetry (JSON format)
  app.post("/api/ask-radar", async (req, res) => {
    const { question, history, spokenMode, accounts: clientAccounts } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: "Question parameter is required." });
    }

    const currentAccounts: CustomerAccount[] =
      Array.isArray(clientAccounts) && clientAccounts.length > 0
        ? clientAccounts
        : accountsStore;

    const ai = getGeminiClient();
    const dataContext = buildCopilotDatasetContext(currentAccounts);

    if (!ai) {
      const fallbackAnswer = generateRuleEngineAnswer(question, currentAccounts);
      return res.json({ answer: fallbackAnswer, model: "radar-rule-engine", liveAI: false });
    }

    try {
      const historyContext = Array.isArray(history) && history.length > 0
        ? `Recent Conversation Context:\n${history.slice(-4).map((h: { role: string; text: string }) => `${h.role === 'user' ? 'User' : 'Copilot'}: ${h.text}`).join('\n')}\n\n`
        : '';

      const prompt = `You are the Retention Radar Voice Copilot, an AI assistant for B2B Customer Success and Revenue Retention teams.

Account Telemetry Dataset (${dataContext.totalAccounts} total accounts in portfolio):
${dataContext.formattedAccounts}

Portfolio Summary Metrics:
- Total Portfolio MRR: $${dataContext.totalMrr.toLocaleString()}/mo across ${dataContext.totalAccounts} accounts
- Critical Risk Accounts (Score ≥ 65): ${dataContext.criticalAccounts.length} accounts (${dataContext.criticalAccounts.map(a => `${a.name}: ${a.riskScore}/100, $${a.mrr.toLocaleString()}/mo, Renewal in ${a.contractRenewalDays}d, ${a.urgentTickets} urgent tickets, usage ${a.usageTrend} ${a.usageChangePercent}%`).join('; ')})
- Total At-Risk Critical MRR: $${dataContext.totalCriticalMrr.toLocaleString()}/mo
- Moderate Risk Accounts (Score 35–64): ${dataContext.mediumAccounts.length} accounts ($${dataContext.totalMediumMrr.toLocaleString()}/mo)
- Healthy Accounts (Score < 35): ${dataContext.lowRiskAccounts.length} accounts ($${dataContext.totalLowRiskMrr.toLocaleString()}/mo)

${historyContext}User Query: "${question}"

Instructions:
1. First, understand the intent of the User Query:
   - If the user asks a general or meta question (e.g. "who are you", "what can you do", "introduce yourself", "how can you help"):
     Respond with a friendly, concise description of your capabilities as the Retention Radar Voice Copilot (e.g. "I'm the Retention Radar Voice Copilot. You can ask me about account health, churn risk, high-priority accounts needing attention, or specific customer deep dives like Apex Global Logistics."). Do NOT dump the portfolio summary unless requested.
   - If the user asks about specific accounts (e.g. "summarize Apex Global Logistics", "tell me about Novaware"):
     Focus solely on that specific account: its risk score, risk factors, renewal window, MRR, ticket blockers, and recommended CS action.
   - If the user asks which accounts need attention today or asks about critical churn risks / danger:
     List the top high-risk accounts requiring immediate intervention (e.g. Apex Global Logistics, Novaware Software, OmniStack Financial, Vanguard Health Tech) with their exact risk scores, renewal timelines, MRR, and urgent tickets.
   - If the user asks about revenue, renewals, tickets, usage, or expansion:
     Answer specifically regarding that topic using exact numbers from the telemetry dataset.
2. Only return account-specific data when the question actually relates to accounts, customers, or risk.
3. Use exact real values from the telemetry dataset. Do not make up or hallucinate figures.
4. Keep the response concise, clear, and high-impact (2-3 short paragraphs or clean bullet points).
${spokenMode ? '5. Format cleanly for natural spoken audio playback without awkward markdown symbols.' : ''}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Retention Radar Voice Copilot. Always answer the user's specific question directly. If asked general or identity questions like 'who are you', introduce yourself concisely without dumping portfolio risk data. Only provide account telemetry details when relevant to the user's question.",
          maxOutputTokens: 400,
        }
      });

      const answerText = response.text?.trim();
      if (answerText) {
        return res.json({ answer: answerText, model: "gemini-2.5-flash", liveAI: true });
      } else {
        const fallbackAnswer = generateRuleEngineAnswer(question, currentAccounts);
        return res.json({ answer: fallbackAnswer, model: "radar-rule-engine", liveAI: false });
      }
    } catch (err: any) {
      console.warn("Ask Radar Gemini transient issue (fallback used):", err?.status || err?.message || "fallback");
      const fallbackAnswer = generateRuleEngineAnswer(question, currentAccounts);
      return res.json({ answer: fallbackAnswer, model: "radar-rule-engine", liveAI: false, fallback: true });
    }
  });

  // GET & POST /api/executive-summary - One-paragraph AI-written executive state summary
  const handleExecutiveSummary = async (_req: any, res: any) => {
    const ai = getGeminiClient();
    const criticalAccounts = accountsStore.filter(a => a.riskScore >= 65);
    const worseningAccounts = accountsStore.filter(a => {
      if (a.riskHistory && a.riskHistory.length >= 2) {
        return a.riskHistory[a.riskHistory.length - 1] > a.riskHistory[a.riskHistory.length - 2];
      }
      return a.riskScore >= 65;
    });

    const totalMrrAtRisk = criticalAccounts.reduce((sum, a) => sum + a.mrr, 0);
    const topWorseningNames = worseningAccounts.slice(0, 3).map(a => a.name).join(", ");
    const renewingSoon = accountsStore.filter(a => a.contractRenewalDays <= 60 && a.riskScore >= 50);

    const fallbackSummary = `This week, ${criticalAccounts.length} accounts are currently in critical churn danger (${worseningAccounts.length} showing deteriorating health trends), putting $${totalMrrAtRisk.toLocaleString()}/mo in recurring revenue at immediate risk. The primary drivers are compounding support ticket escalations and declining seat utilization, led by ${topWorseningNames}. Immediate customer success intervention and executive triage are urgently required for ${criticalAccounts.slice(0, 2).map(a => `${a.name} (Renewal in ${a.contractRenewalDays}d)`).join(" and ")} before contract decision windows close.`;

    // Serve from cache if fresh (< 2 minutes old)
    const now = Date.now();
    if (executiveSummaryCache && (now - executiveSummaryCache.timestamp < 120000)) {
      return res.json({
        summary: executiveSummaryCache.summary,
        worseningCount: executiveSummaryCache.worseningCount,
        criticalCount: executiveSummaryCache.criticalCount,
        totalMrrAtRisk: executiveSummaryCache.totalMrrAtRisk,
        model: executiveSummaryCache.model,
        cached: true
      });
    }

    if (!ai) {
      return res.json({
        summary: fallbackSummary,
        worseningCount: worseningAccounts.length,
        criticalCount: criticalAccounts.length,
        totalMrrAtRisk,
        model: "heuristic-baseline"
      });
    }

    try {
      const prompt = `Write a crisp, authoritative, one-paragraph (3-4 sentences) executive summary briefing for the VP of Customer Success and Executive Leadership.
Summarize the current portfolio health state:
- Number of accounts in critical risk (score ≥ 65): ${criticalAccounts.length} accounts representing $${totalMrrAtRisk.toLocaleString()}/mo in MRR.
- Accounts that worsened this week: ${worseningAccounts.length} accounts (notably: ${topWorseningNames}).
- Primary risk drivers across the portfolio: severe usage/seat declines, unanswered urgent integration tickets, and upcoming renewals (<60 days for ${renewingSoon.length} at-risk accounts).
- Which specific accounts need immediate executive attention: ${criticalAccounts.slice(0, 3).map(a => `${a.name} (Risk ${a.riskScore}, ${a.contractRenewalDays}d renewal)`).join(", ")}.

Guidelines:
- Return ONLY ONE cohesive, punchy paragraph.
- Be direct, data-specific, and executive-ready.
- Highlight dollar values and key account names cleanly.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the chief retention intelligence officer. Produce concise, high-impact executive summaries on portfolio churn risk with zero fluff.",
        }
      });

      const generatedSummary = response.text?.trim() || fallbackSummary;
      executiveSummaryCache = {
        summary: generatedSummary,
        worseningCount: worseningAccounts.length,
        criticalCount: criticalAccounts.length,
        totalMrrAtRisk,
        model: "gemini-2.5-flash",
        timestamp: Date.now()
      };

      res.json({
        summary: generatedSummary,
        worseningCount: worseningAccounts.length,
        criticalCount: criticalAccounts.length,
        totalMrrAtRisk,
        model: "gemini-2.5-flash"
      });
    } catch (err: any) {
      console.warn("Executive summary Gemini transient issue (heuristic fallback used):", err?.status || err?.message || "fallback");
      res.json({
        summary: fallbackSummary,
        worseningCount: worseningAccounts.length,
        criticalCount: criticalAccounts.length,
        totalMrrAtRisk,
        model: "fallback"
      });
    }
  };

  app.get("/api/executive-summary", handleExecutiveSummary);
  app.post("/api/executive-summary", handleExecutiveSummary);

  // POST generate retention emails for all critical accounts
  app.post("/api/generate-bulk-emails", async (_req, res) => {
    const criticalAccounts = accountsStore.filter(a => a.riskScore >= 65);
    const ai = getGeminiClient();

    if (!ai) {
      const drafts = criticalAccounts.map(acc => ({
        accountId: acc.id,
        accountName: acc.name,
        contactName: `VP of Customer Operations at ${acc.name}`,
        subject: `Priority Sync: Accelerating your team's success with our platform`,
        body: `Hi Team,\n\nI noticed your team's active seat usage has slowed recently, and you currently have ${acc.urgentTickets > 0 ? `${acc.urgentTickets} high-priority support items` : 'several questions logged'}. With your contract renewal coming up in ${acc.contractRenewalDays} days, we want to make sure you are getting the absolute maximum value from our platform.\n\nRecommended Next Step: ${acc.recommendedAction}\n\nCould we jump on a brief 15-minute sync this Thursday?\n\nBest regards,\nCustomer Success Leadership`,
        status: 'draft',
        riskScore: acc.riskScore,
        mrr: acc.mrr
      }));
      return res.json({ drafts, count: drafts.length, liveAI: false });
    }

    try {
      const prompt = `Generate tailored, high-converting retention outreach emails for the following critical high-risk customer accounts:
${JSON.stringify(criticalAccounts.map(a => ({
  id: a.id,
  name: a.name,
  industry: a.industry,
  mrr: a.mrr,
  riskScore: a.riskScore,
  urgentTickets: a.urgentTickets,
  renewalDays: a.contractRenewalDays,
  explanation: a.explanation,
  recommendedAction: a.recommendedAction
})), null, 2)}

For EACH critical account, produce:
1. Subject line (compelling, empathetic, non-salesy)
2. Contact person title
3. Full email body (personalized, directly addressing their specific pain points like tickets or renewal, proposing the recommended action, and inviting a short triage call)

Respond with a JSON array matching the schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a master of B2B Executive Retention Communications. Write empathetic, value-oriented emails that save accounts on the brink of churn.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                accountId: { type: Type.STRING },
                accountName: { type: Type.STRING },
                contactName: { type: Type.STRING },
                subject: { type: Type.STRING },
                body: { type: Type.STRING }
              },
              required: ["accountId", "accountName", "contactName", "subject", "body"]
            }
          }
        }
      });

      const parsedDrafts = JSON.parse(response.text || "[]");
      const enrichedDrafts = parsedDrafts.map((d: any) => {
        const acc = criticalAccounts.find(a => a.id === d.accountId);
        return {
          ...d,
          riskScore: acc?.riskScore || 80,
          mrr: acc?.mrr || 5000,
          status: 'draft'
        };
      });

      res.json({ drafts: enrichedDrafts, count: enrichedDrafts.length, liveAI: true });
    } catch (err: any) {
      console.warn("Bulk email Gemini transient issue (fallback used):", err?.status || err?.message || "fallback");
      // Fallback
      const drafts = criticalAccounts.map(acc => ({
        accountId: acc.id,
        accountName: acc.name,
        contactName: `VP of Customer Operations at ${acc.name}`,
        subject: `Priority Review: Dedicated technical support for ${acc.name}`,
        body: `Hi Team,\n\nI wanted to personally reach out regarding your current experience on our platform. With renewal coming up in ${acc.contractRenewalDays} days and key tickets logged, we want to ensure any roadblocks are completely eliminated.\n\nRecommended Action: ${acc.recommendedAction}\n\nLet's coordinate a brief 15-minute check-in this week.\n\nBest regards,\nExecutive Customer Success`,
        status: 'draft',
        riskScore: acc.riskScore,
        mrr: acc.mrr
      }));
      res.json({ drafts, count: drafts.length, liveAI: false, fallback: true });
    }
  });

  // POST update account parameters (e.g. for What-If scenario simulation)
  app.post("/api/accounts/update", async (req, res) => {
    const { id, updates } = req.body;
    const idx = accountsStore.findIndex(a => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Account not found" });
    }

    // Merge updates
    const updatedAccount = { ...accountsStore[idx], ...updates };
    
    // Recalculate with Gemini
    const ai = getGeminiClient();
    let result;
    if (ai) {
      result = await analyzeAccountWithGemini(updatedAccount, ai);
    } else {
      const fallback = heuristicAnalysis(updatedAccount);
      result = {
        riskScore: fallback.riskScore,
        riskCategory: calculateCategory(fallback.riskScore),
        explanation: fallback.explanation,
        recommendedAction: fallback.recommendedAction,
        keyFactors: fallback.keyFactors
      };
    }

    accountsStore[idx] = {
      ...updatedAccount,
      ...result,
      lastAnalyzedAt: new Date().toISOString()
    };

    accountsStore.sort((a, b) => b.riskScore - a.riskScore);
    invalidateSummaryCache();
    res.json({ account: accountsStore[idx], accounts: accountsStore });
  });

  // POST reset accounts
  app.post("/api/accounts/reset", (_req, res) => {
    accountsStore = JSON.parse(JSON.stringify(INITIAL_MOCK_ACCOUNTS));
    accountsStore.sort((a, b) => b.riskScore - a.riskScore);
    invalidateSummaryCache();
    res.json({ accounts: accountsStore });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Retention Radar server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
