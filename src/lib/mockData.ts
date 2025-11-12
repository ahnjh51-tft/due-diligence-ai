// Mock data for TechCorp Inc. - B2B SaaS company
export interface FinancialData {
  period: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  netIncome: number;
  cash: number;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  freeCashFlow: number;
}

export interface KPI {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  target: number;
  unit: string;
  trend: "up" | "down";
  category: string;
}

export interface Segment {
  name: string;
  revenue: number;
  growth: number;
  margin: number;
}

export const mockFinancials: FinancialData[] = [
  {
    period: "2023 Q1",
    revenue: 2000000,
    cogs: 500000,
    grossProfit: 1500000,
    operatingExpenses: 1700000,
    operatingIncome: -200000,
    netIncome: -200000,
    cash: 5000000,
    operatingCashFlow: -150000,
    investingCashFlow: -50000,
    financingCashFlow: 3000000,
    freeCashFlow: -200000,
  },
  {
    period: "2023 Q2",
    revenue: 2100000,
    cogs: 525000,
    grossProfit: 1575000,
    operatingExpenses: 1750000,
    operatingIncome: -175000,
    netIncome: -175000,
    cash: 4675000,
    operatingCashFlow: -140000,
    investingCashFlow: -35000,
    financingCashFlow: 0,
    freeCashFlow: -175000,
  },
  {
    period: "2023 Q3",
    revenue: 2400000,
    cogs: 600000,
    grossProfit: 1800000,
    operatingExpenses: 1800000,
    operatingIncome: 0,
    netIncome: 0,
    cash: 4500000,
    operatingCashFlow: -50000,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: -75000,
  },
  {
    period: "2023 Q4",
    revenue: 2500000,
    cogs: 625000,
    grossProfit: 1875000,
    operatingExpenses: 1850000,
    operatingIncome: 25000,
    netIncome: 25000,
    cash: 4450000,
    operatingCashFlow: 0,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: -25000,
  },
  {
    period: "2024 Q1",
    revenue: 3000000,
    cogs: 750000,
    grossProfit: 2250000,
    operatingExpenses: 2000000,
    operatingIncome: 250000,
    netIncome: 250000,
    cash: 4675000,
    operatingCashFlow: 200000,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: 175000,
  },
  {
    period: "2024 Q2",
    revenue: 3500000,
    cogs: 875000,
    grossProfit: 2625000,
    operatingExpenses: 2100000,
    operatingIncome: 525000,
    netIncome: 525000,
    cash: 5175000,
    operatingCashFlow: 475000,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: 450000,
  },
  {
    period: "2024 Q3",
    revenue: 4000000,
    cogs: 1000000,
    grossProfit: 3000000,
    operatingExpenses: 2200000,
    operatingIncome: 800000,
    netIncome: 800000,
    cash: 5950000,
    operatingCashFlow: 750000,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: 725000,
  },
  {
    period: "2024 Q4",
    revenue: 4500000,
    cogs: 1125000,
    grossProfit: 3375000,
    operatingExpenses: 2300000,
    operatingIncome: 1075000,
    netIncome: 1075000,
    cash: 7000000,
    operatingCashFlow: 1025000,
    investingCashFlow: -25000,
    financingCashFlow: 0,
    freeCashFlow: 1000000,
  },
];

export const mockKPIs: KPI[] = [
  {
    id: "cac",
    name: "Customer Acquisition Cost",
    value: 450,
    previousValue: 520,
    target: 400,
    unit: "$",
    trend: "down",
    category: "Marketing",
  },
  {
    id: "ltv",
    name: "Lifetime Value",
    value: 2800,
    previousValue: 2500,
    target: 3000,
    unit: "$",
    trend: "up",
    category: "Revenue",
  },
  {
    id: "churn",
    name: "Monthly Churn Rate",
    value: 4.2,
    previousValue: 5.1,
    target: 3.5,
    unit: "%",
    trend: "down",
    category: "Retention",
  },
  {
    id: "arr",
    name: "Annual Recurring Revenue",
    value: 15000000,
    previousValue: 10000000,
    target: 20000000,
    unit: "$",
    trend: "up",
    category: "Revenue",
  },
  {
    id: "gross_retention",
    name: "Gross Retention",
    value: 92,
    previousValue: 90,
    target: 95,
    unit: "%",
    trend: "up",
    category: "Retention",
  },
  {
    id: "net_retention",
    name: "Net Revenue Retention",
    value: 115,
    previousValue: 110,
    target: 120,
    unit: "%",
    trend: "up",
    category: "Revenue",
  },
];

export const mockSegments: Segment[] = [
  {
    name: "Enterprise",
    revenue: 9000000,
    growth: 55,
    margin: 78,
  },
  {
    name: "Mid-Market",
    revenue: 4500000,
    growth: 45,
    margin: 73,
  },
  {
    name: "SMB",
    revenue: 1500000,
    growth: 30,
    margin: 68,
  },
];

export const mockAuditorQuestions = [
  {
    id: "1",
    question: "What was the revenue growth rate in Q3 2024?",
    category: "Financial",
    priority: "High" as const,
    status: "unanswered" as const,
  },
  {
    id: "2",
    question: "Please provide breakdown of operating expenses",
    category: "Financial",
    priority: "High" as const,
    status: "unanswered" as const,
  },
  {
    id: "3",
    question: "What is your customer concentration risk?",
    category: "Operations",
    priority: "Medium" as const,
    status: "unanswered" as const,
  },
];

export const mockRisks = {
  financial: {
    liquidity: "low",
    profitability: "low",
    leverage: "low",
  },
  customer: {
    concentration: "high",
    dependency: "medium",
  },
  legal: {
    contracts: "low",
    regulatory: "low",
  },
  market: {
    competition: "medium",
    marketShare: "low",
  },
  operational: {
    keyPerson: "medium",
    supplyChain: "low",
  },
};

export const mockBenchmarks = {
  revenueGrowth: { company: 87.5, industry: 25 },
  grossMargin: { company: 75, industry: 70 },
  operatingMargin: { company: 15, industry: 10 },
  evRevenue: { company: 10, industry: 8 },
  cac: { company: 450, industry: 600 },
  ltv: { company: 2800, industry: 2400 },
  churn: { company: 4.2, industry: 5.5 },
};
