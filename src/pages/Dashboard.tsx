import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, TrendingUp, DollarSign, Users, Target } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { fetchIncomeStatement, fetchKPIs } from '@/lib/supabaseData';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const Dashboard = () => {
  const { data: incomeData = [], isLoading: loadingIncome } = useQuery({
    queryKey: ['income-statement'],
    queryFn: fetchIncomeStatement
  });

  const { data: kpis = [], isLoading: loadingKPIs } = useQuery({
    queryKey: ['kpis'],
    queryFn: fetchKPIs
  });

  const latestQuarter = incomeData[incomeData.length - 1] || { revenue: 0, gross_profit: 0, operating_income: 0, net_income: 0 };
  const previousQuarter = incomeData[incomeData.length - 2] || { revenue: 0, gross_profit: 0 };
  
  const revenueGrowth = previousQuarter.revenue > 0 
    ? ((latestQuarter.revenue - previousQuarter.revenue) / previousQuarter.revenue * 100).toFixed(1)
    : '0.0';
  
  // Get latest ARR from KPIs
  const arrKPI = kpis.find(k => k.name.toLowerCase().includes('arr') || k.name.toLowerCase().includes('recurring'));
  const currentArr = arrKPI?.value || 15000000;
  
  const grossMargin = latestQuarter.revenue > 0 
    ? ((latestQuarter.gross_profit / latestQuarter.revenue) * 100).toFixed(1)
    : '0.0';
  
  const burnRateKPI = kpis.find(k => k.name.toLowerCase().includes('burn'));
  const burnRate = burnRateKPI?.value || 200000;

  const revenueData = incomeData.map(q => ({
    period: q.period,
    revenue: q.revenue / 1000000,
  }));

  const marginData = incomeData.map(q => ({
    period: q.period,
    gross: q.revenue > 0 ? ((q.gross_profit / q.revenue) * 100) : 0,
    operating: q.revenue > 0 ? ((q.operating_income / q.revenue) * 100) : 0,
  }));

  if (loadingIncome || loadingKPIs) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Key metrics and financial performance at a glance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{revenueGrowth}%</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              vs previous quarter
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Annual Recurring Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">${(currentArr / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Growing steadily
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-accent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gross Margin</CardTitle>
            <Target className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{grossMargin}%</div>
            <p className="text-xs text-muted-foreground">Healthy margin</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-chart-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Burn Rate</CardTitle>
            <Users className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3">${(burnRate / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <ArrowDownRight className="h-3 w-3 mr-1" />
              Decreasing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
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
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                  name="Revenue ($M)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit Margins</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={marginData}>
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
                <Bar dataKey="gross" fill="hsl(var(--primary))" name="Gross Margin %" />
                <Bar dataKey="operating" fill="hsl(var(--chart-2))" name="Operating Margin %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* KPI Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Key Performance Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {kpis.slice(0, 6).map((kpi) => (
              <div key={kpi.id} className="border-l-4 border-l-primary pl-4 py-2">
                <div className="text-sm font-medium text-muted-foreground">{kpi.name}</div>
                <div className="text-2xl font-bold text-foreground mt-1">
                  {kpi.unit === "$" ? "$" : ""}{kpi.value.toLocaleString()}{kpi.unit === "%" ? "%" : ""}
                </div>
                <div className="text-xs text-muted-foreground mt-1 flex items-center">
                  {kpi.trend === "up" ? (
                    <ArrowUpRight className="h-3 w-3 text-success mr-1" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-destructive mr-1" />
                  )}
                  vs {kpi.previous_value?.toLocaleString() || 0}
                </div>
              </div>
            ))}
          </div>
          {kpis.length === 0 && (
            <div className="text-center p-12 text-muted-foreground">
              <p>No KPI data available</p>
              <p className="text-sm mt-1">Upload data in Data Management to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
