import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from '@tanstack/react-query';
import { fetchSegments } from '@/lib/supabaseData';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, DollarSign, Percent } from "lucide-react";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const Segments = () => {
  const { data: allSegments = [], isLoading } = useQuery({
    queryKey: ['segments'],
    queryFn: fetchSegments
  });

  // Get latest period for each segment
  const latestSegments = allSegments.reduce((acc: any[], seg) => {
    const existing = acc.find(s => s.name === seg.name);
    if (!existing || new Date(seg.period_date) > new Date(existing.period_date)) {
      return [...acc.filter(s => s.name !== seg.name), seg];
    }
    return acc;
  }, []);

  const totalRevenue = latestSegments.reduce((sum, s) => sum + s.revenue, 0);

  const pieData = latestSegments.map((segment, index) => ({
    name: segment.name,
    value: segment.revenue,
    percentage: totalRevenue > 0 ? (segment.revenue / totalRevenue * 100).toFixed(1) : '0',
    color: COLORS[index % COLORS.length],
  }));

  const growthData = latestSegments.map((segment) => ({
    name: segment.name,
    growth: segment.growth,
    margin: segment.margin,
  }));

  const formatCurrency = (value: number) => `$${(value / 1000000).toFixed(1)}M`;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Business Segments</h1>
        <p className="text-muted-foreground mt-1">Performance analysis across different business units</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {latestSegments.slice(0, 3).map((segment, index) => (
          <Card key={segment.name} className={`border-l-4`} style={{ borderLeftColor: COLORS[index] }}>
            <CardHeader>
              <CardTitle className="text-lg">{segment.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Revenue</p>
                <p className="text-2xl font-bold" style={{ color: COLORS[index] }}>
                  {formatCurrency(segment.revenue)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {((segment.revenue / totalRevenue) * 100).toFixed(1)}% of total
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                <div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Growth
                  </p>
                  <p className="text-lg font-semibold text-success">{segment.growth}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3 w-3" />
                    Margin
                  </p>
                  <p className="text-lg font-semibold text-foreground">{segment.margin}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Revenue Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)"
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="mt-4 space-y-2">
              {pieData.map((segment, index) => (
                <div key={segment.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
                    <span className="font-medium">{segment.name}</span>
                  </div>
                  <span className="text-muted-foreground">{formatCurrency(segment.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Growth vs Margin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)"
                  }}
                  formatter={(value: number) => `${value}%`}
                />
                <Legend />
                <Bar dataKey="growth" fill="hsl(var(--chart-2))" name="Growth Rate %" />
                <Bar dataKey="margin" fill="hsl(var(--chart-3))" name="Profit Margin %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Segment Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <h4 className="font-semibold text-foreground mb-2">Enterprise (60% of revenue)</h4>
              <p className="text-sm text-muted-foreground">
                Fastest growing segment at 55% YoY with highest margins (78%). Focus on this segment is driving overall company growth.
                Large deal sizes and lower churn make this the most profitable segment.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-success/5 border border-success/20">
              <h4 className="font-semibold text-foreground mb-2">Mid-Market (30% of revenue)</h4>
              <p className="text-sm text-muted-foreground">
                Solid growth at 45% with healthy 73% margins. Sweet spot between volume and deal size.
                This segment provides predictable revenue with lower acquisition costs than Enterprise.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-chart-3/10 border border-chart-3/20">
              <h4 className="font-semibold text-foreground mb-2">SMB (10% of revenue)</h4>
              <p className="text-sm text-muted-foreground">
                Growing at 30% but represents smallest portion of revenue. Higher churn and lower margins (68%) compared to larger segments.
                Consider whether to continue investing in this segment or focus resources on Enterprise/Mid-Market.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h4 className="font-semibold text-foreground mb-2">Strategic Recommendation</h4>
            <p className="text-sm text-muted-foreground">
              Double down on Enterprise and Mid-Market segments which drive 90% of revenue and have superior unit economics. 
              Consider establishing minimum deal sizes or implementing product-led growth for SMB segment to improve margins.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Segments;
