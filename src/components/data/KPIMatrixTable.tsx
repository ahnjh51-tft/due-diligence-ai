import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { PeriodAnnotationButton } from '@/components/annotations/PeriodAnnotationButton';
import { AnnotationTooltip } from '@/components/annotations/AnnotationTooltip';

interface KPI {
  id: string;
  name: string;
  period: string;
  period_date: string;
  value: number;
  target?: number;
  unit?: string;
  category: string;
  trend?: string;
  previous_value?: number;
}

interface KPIMatrixTableProps {
  kpis: KPI[];
  annotations: any[];
  onAnnotationClick: (period: string, metricName: string) => void;
}

export const KPIMatrixTable = ({ kpis, annotations, onAnnotationClick }: KPIMatrixTableProps) => {
  // Transform KPIs into matrix format
  // Periods as rows, KPI names as columns
  const periods = [...new Set(kpis.map(kpi => kpi.period))].sort();
  const kpiNames = [...new Set(kpis.map(kpi => kpi.name))].sort();
  
  // Create data matrix: period -> kpiName -> value
  const matrix: Record<string, Record<string, KPI>> = {};
  kpis.forEach(kpi => {
    if (!matrix[kpi.period]) matrix[kpi.period] = {};
    matrix[kpi.period][kpi.name] = kpi;
  });

  const getAnnotationsForCell = (period: string, metricName: string) => {
    return annotations.filter(
      a => a.period === period && a.metric_name === metricName && a.table_name === 'kpis'
    );
  };

  const formatValue = (kpi: KPI) => {
    const unit = kpi.unit || '';
    if (unit === '%') return `${kpi.value.toFixed(1)}%`;
    if (unit === 'M' || unit === 'Million') return `${(kpi.value / 1000000).toFixed(2)}M`;
    if (unit === 'K' || unit === 'Thousand') return `${(kpi.value / 1000).toFixed(1)}K`;
    return kpi.value.toLocaleString();
  };

  const getProgress = (kpi: KPI) => {
    if (!kpi.target) return null;
    return Math.round((kpi.value / kpi.target) * 100);
  };

  const getTrendColor = (trend?: string) => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-muted-foreground';
  };

  return (
    <Card className="p-6">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold w-32">Period</TableHead>
              {kpiNames.map(name => (
                <TableHead key={name} className="font-semibold text-center min-w-40">
                  {name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {periods.map(period => (
              <TableRow key={period}>
                <TableCell className="font-medium">{period}</TableCell>
                {kpiNames.map(name => {
                  const kpi = matrix[period]?.[name];
                  const cellAnnotations = getAnnotationsForCell(period, name);
                  const hasAnnotation = cellAnnotations.length > 0;
                  
                  return (
                    <TableCell key={`${period}-${name}`} className="text-center">
                      {kpi ? (
                        <div className="space-y-1">
                          <div className="flex items-center justify-center gap-2">
                            <span className="font-semibold text-lg">
                              {formatValue(kpi)}
                            </span>
                            {kpi.trend && (
                              <span className={getTrendColor(kpi.trend)}>
                                {kpi.trend === 'up' ? (
                                  <TrendingUp className="w-4 h-4" />
                                ) : (
                                  <TrendingDown className="w-4 h-4" />
                                )}
                              </span>
                            )}
                          </div>
                          {kpi.target && (
                            <div className="flex items-center justify-center gap-1">
                              <Badge 
                                variant="outline" 
                                className={
                                  getProgress(kpi)! >= 100 
                                    ? 'bg-green-50 text-green-700 border-green-200' 
                                    : getProgress(kpi)! >= 70
                                    ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                    : 'bg-red-50 text-red-700 border-red-200'
                                }
                              >
                                {getProgress(kpi)}%
                              </Badge>
                            </div>
                          )}
                          <div className="flex items-center justify-center gap-1 mt-1">
                            {hasAnnotation ? (
                              <AnnotationTooltip annotations={cellAnnotations}>
                                <PeriodAnnotationButton
                                  onClick={() => onAnnotationClick(period, name)}
                                  hasAnnotation={true}
                                />
                              </AnnotationTooltip>
                            ) : (
                              <PeriodAnnotationButton
                                onClick={() => onAnnotationClick(period, name)}
                                hasAnnotation={false}
                              />
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
