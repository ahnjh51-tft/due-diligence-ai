import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchKPIs, fetchAnnotations, insertAnnotation, updateAnnotation, deleteAnnotation } from '@/lib/supabaseData';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown } from "lucide-react";
import { useState } from 'react';
import { AnnotationDialog } from '@/components/annotations/AnnotationDialog';
import { Annotation } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';

const KPIs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [annotationDialog, setAnnotationDialog] = useState<{
    open: boolean;
    annotation: Annotation | null;
    period: string;
    metricName: string;
  }>({
    open: false,
    annotation: null,
    period: '',
    metricName: '',
  });

  const { data: kpis = [], isLoading } = useQuery({
    queryKey: ['kpis'],
    queryFn: fetchKPIs
  });

  const { data: rawAnnotations = [] } = useQuery({
    queryKey: ['annotations'],
    queryFn: fetchAnnotations
  });

  const annotations: Annotation[] = rawAnnotations.map((ann: any) => ({
    ...ann,
    table_name: ann.table_name || '',
    period: ann.period || '',
    metric_name: ann.metric_name || '',
  }));

  const groupedKPIs = kpis.reduce((acc, kpi) => {
    if (!acc[kpi.category]) acc[kpi.category] = [];
    acc[kpi.category].push(kpi);
    return acc;
  }, {} as Record<string, typeof kpis>);

  // Transform data for charts
  const getChartData = (categoryKpis: typeof kpis) => {
    const kpiNames = [...new Set(categoryKpis.map(k => k.name))];
    const periods = [...new Set(categoryKpis.map(k => k.period))].sort();
    
    return periods.map(period => {
      const dataPoint: any = { period };
      kpiNames.forEach(name => {
        const kpi = categoryKpis.find(k => k.period === period && k.name === name);
        if (kpi) {
          dataPoint[name] = kpi.value;
        }
      });
      return dataPoint;
    });
  };

  const formatYAxis = (value: number, unit?: string) => {
    if (unit === '%') return `${value}%`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return value.toLocaleString();
  };

  const getCategoryColor = (index: number) => {
    const colors = [
      'hsl(var(--chart-1))',
      'hsl(var(--chart-2))',
      'hsl(var(--chart-3))',
      'hsl(var(--chart-4))',
      'hsl(var(--chart-5))',
    ];
    return colors[index % colors.length];
  };

  const insertMutation = useMutation({
    mutationFn: insertAnnotation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations'] });
      toast({ title: "Annotation saved successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => updateAnnotation(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations'] });
      toast({ title: "Annotation updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAnnotation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annotations'] });
      toast({ title: "Annotation deleted successfully" });
    },
  });

  const handleAnnotationClick = (period: string, metricName: string) => {
    const existingAnnotation = annotations.find(
      a => a.period === period && a.metric_name === metricName && a.table_name === 'kpis'
    );
    setAnnotationDialog({
      open: true,
      annotation: existingAnnotation || null,
      period,
      metricName,
    });
  };

  const handleSaveAnnotation = (annotationData: Omit<Annotation, 'id' | 'createdAt'>) => {
    if (annotationDialog.annotation) {
      updateMutation.mutate({
        id: annotationDialog.annotation.id,
        updates: {
          ...annotationData,
          table_name: 'kpis',
          period: annotationDialog.period,
          metric_name: annotationDialog.metricName,
        },
      });
    } else {
      insertMutation.mutate({
        ...annotationData,
        table_name: 'kpis',
        period: annotationDialog.period,
        metric_name: annotationDialog.metricName,
      });
    }
  };

  const handleDeleteAnnotation = (id: string) => {
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Key Performance Indicators</h1>
        <p className="text-muted-foreground mt-1">Track critical business metrics and performance trends over time</p>
      </div>

      {Object.entries(groupedKPIs).map(([category, categoryKpis]) => {
        const chartData = getChartData(categoryKpis);
        const kpiNames = [...new Set(categoryKpis.map(k => k.name))];
        const sampleKpi = categoryKpis[0];

        return (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                {category}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* KPI Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {kpiNames.map(name => {
                  const latestKpi = categoryKpis
                    .filter(k => k.name === name)
                    .sort((a, b) => new Date(b.period_date).getTime() - new Date(a.period_date).getTime())[0];
                  
                  if (!latestKpi) return null;

                  const changePercent = latestKpi.previous_value 
                    ? ((latestKpi.value - latestKpi.previous_value) / latestKpi.previous_value * 100)
                    : 0;
                  const isPositive = latestKpi.trend === 'up' ? changePercent > 0 : changePercent < 0;

                  return (
                    <div key={name} className="p-4 rounded-lg border bg-card">
                      <div className="text-sm text-muted-foreground mb-1">{name}</div>
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-2xl font-bold">
                            {latestKpi.unit === '$' && '$'}
                            {latestKpi.value.toLocaleString()}
                            {latestKpi.unit === '%' && '%'}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {isPositive ? (
                              <TrendingUp className="h-3 w-3 text-success" />
                            ) : (
                              <TrendingDown className="h-3 w-3 text-destructive" />
                            )}
                            <span className={`text-xs ${isPositive ? 'text-success' : 'text-destructive'}`}>
                              {Math.abs(changePercent).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        {latestKpi.target && (
                          <Badge 
                            variant={
                              (latestKpi.value / latestKpi.target) >= 1 ? 'default' : 'secondary'
                            }
                          >
                            {((latestKpi.value / latestKpi.target) * 100).toFixed(0)}% to target
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chart */}
              <div className="mt-6">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData}>
                    <defs>
                      {kpiNames.map((name, index) => (
                        <linearGradient key={name} id={`color${category}${index}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={getCategoryColor(index)} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={getCategoryColor(index)} stopOpacity={0}/>
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="period" 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => formatYAxis(value, sampleKpi?.unit)}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [
                        sampleKpi?.unit === '%' ? `${value}%` : 
                        sampleKpi?.unit === '$' ? `$${value.toLocaleString()}` :
                        value.toLocaleString(),
                        ''
                      ]}
                    />
                    <Legend />
                    {kpiNames.map((name, index) => (
                      <Area
                        key={name}
                        type="monotone"
                        dataKey={name}
                        stroke={getCategoryColor(index)}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#color${category}${index})`}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">Performance Overview</h3>
              <p className="text-sm text-muted-foreground">
                Track your key metrics over time and add annotations to document important milestones, 
                market changes, or strategic decisions that impact performance.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <AnnotationDialog
        open={annotationDialog.open}
        onClose={() => setAnnotationDialog({ ...annotationDialog, open: false })}
        annotation={annotationDialog.annotation || undefined}
        chartId="kpis"
        dataPoint={`${annotationDialog.period} - ${annotationDialog.metricName}`}
        onSave={handleSaveAnnotation}
        onDelete={handleDeleteAnnotation}
        context={{
          table_name: 'kpis',
          period: annotationDialog.period,
          metric_name: annotationDialog.metricName,
        }}
      />
    </div>
  );
};

export default KPIs;
