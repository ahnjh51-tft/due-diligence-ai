import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from '@tanstack/react-query';
import { fetchIncomeStatement, fetchCashFlowStatement, fetchBalanceSheet } from '@/lib/supabaseData';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const Financials = () => {
  const [view, setView] = useState<"quarterly" | "yearly">("quarterly");

  const { data: incomeData = [], isLoading: loadingIncome } = useQuery({
    queryKey: ['income-statement'],
    queryFn: fetchIncomeStatement
  });

  const { data: cashFlowData = [], isLoading: loadingCash } = useQuery({
    queryKey: ['cash-flow'],
    queryFn: fetchCashFlowStatement
  });

  const { data: balanceData = [], isLoading: loadingBalance } = useQuery({
    queryKey: ['balance-sheet'],
    queryFn: fetchBalanceSheet
  });

  const formatCurrency = (value: number) => `$${(value / 1000000).toFixed(1)}M`;

  const revenueData = incomeData.map(q => ({
    period: q.period,
    revenue: q.revenue / 1000000,
    cogs: q.cogs / 1000000,
    grossProfit: q.gross_profit / 1000000,
  }));

  const profitabilityData = incomeData.map(q => ({
    period: q.period,
    grossMargin: q.revenue > 0 ? (q.gross_profit / q.revenue) * 100 : 0,
    operatingMargin: q.revenue > 0 ? (q.operating_income / q.revenue) * 100 : 0,
    netMargin: q.revenue > 0 ? (q.net_income / q.revenue) * 100 : 0,
  }));

  const cashFlowChartData = cashFlowData.map(q => ({
    period: q.period,
    operating: q.operating_cash_flow / 1000000,
    investing: q.investing_cash_flow / 1000000,
    financing: q.financing_cash_flow / 1000000,
    free: q.free_cash_flow / 1000000,
  }));

  const latestCash = balanceData[balanceData.length - 1];

  if (loadingIncome || loadingCash || loadingBalance) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Financial Statements</h1>
          <p className="text-muted-foreground mt-1">Comprehensive financial performance analysis</p>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-auto">
          <TabsList>
            <TabsTrigger value="quarterly">Quarterly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Tabs defaultValue="income" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="income">Income Statement</TabsTrigger>
          <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
          <TabsTrigger value="balance">Balance Sheet</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)"
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="hsl(var(--chart-1))" name="Revenue ($M)" />
                  <Bar dataKey="cogs" fill="hsl(var(--chart-4))" name="COGS ($M)" />
                  <Bar dataKey="grossProfit" fill="hsl(var(--chart-3))" name="Gross Profit ($M)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Profitability Margins</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={profitabilityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" label={{ value: '%', position: 'insideLeft' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)"
                    }}
                    formatter={(value: any) => `${value.toFixed(1)}%`}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="grossMargin" stroke="hsl(var(--chart-3))" strokeWidth={3} name="Gross Margin" />
                  <Line type="monotone" dataKey="operatingMargin" stroke="hsl(var(--chart-2))" strokeWidth={3} name="Operating Margin" />
                  <Line type="monotone" dataKey="netMargin" stroke="hsl(var(--chart-1))" strokeWidth={3} name="Net Margin" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detailed Income Statement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-semibold">Period</th>
                      <th className="text-right py-2 font-semibold">Revenue</th>
                      <th className="text-right py-2 font-semibold">COGS</th>
                      <th className="text-right py-2 font-semibold">Gross Profit</th>
                      <th className="text-right py-2 font-semibold">OpEx</th>
                      <th className="text-right py-2 font-semibold">Net Income</th>
                    </tr>
                  </thead>
                  <tbody>
                            {incomeData.map((q) => (
                              <tr key={q.id} className="border-b hover:bg-muted/50">
                                <td className="py-3 font-medium">{q.period}</td>
                                <td className="text-right">{formatCurrency(q.revenue)}</td>
                                <td className="text-right text-destructive">{formatCurrency(q.cogs)}</td>
                                <td className="text-right text-success">{formatCurrency(q.gross_profit)}</td>
                                <td className="text-right text-destructive">{formatCurrency(q.operating_expenses)}</td>
                                <td className="text-right font-medium">{formatCurrency(q.net_income)}</td>
                              </tr>
                            ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cash Flow Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={cashFlowChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)"
                    }}
                  />
                  <Legend />
                  <Bar dataKey="operating" fill="hsl(var(--chart-3))" name="Operating ($M)" />
                  <Bar dataKey="investing" fill="hsl(var(--chart-2))" name="Investing ($M)" />
                  <Bar dataKey="financing" fill="hsl(var(--chart-5))" name="Financing ($M)" />
                  <Bar dataKey="free" fill="hsl(var(--chart-1))" name="Free Cash Flow ($M)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Free Cash Flow Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={cashFlowChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="period" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)"
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="free" 
                    stroke="hsl(var(--chart-1))" 
                    strokeWidth={4}
                    dot={{ fill: "hsl(var(--chart-1))", r: 5 }}
                    name="Free Cash Flow ($M)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Balance Sheet Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Total Cash</p>
                  <p className="text-3xl font-bold text-success">
                    {latestCash ? formatCurrency(latestCash.current_assets || 0) : '$0M'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">Current assets position</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Current Ratio</p>
                    <p className="text-2xl font-bold text-foreground">2.8</p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Quick Ratio</p>
                    <p className="text-2xl font-bold text-foreground">2.5</p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Note: Detailed balance sheet data available in Data Export section
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Financials;
