import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCashFlowStatement, updateCashFlowItem, fetchAnnotationsForPeriod } from '@/lib/supabaseData';
import { Pencil, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PeriodAnnotationButton } from '@/components/annotations/PeriodAnnotationButton';
import { AnnotationTooltip } from '@/components/annotations/AnnotationTooltip';

export const CashFlowTable = ({ onAnnotationClick }: { onAnnotationClick?: (period: string) => void }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const { data: cashFlowData = [], isLoading } = useQuery({
    queryKey: ['cash-flow'],
    queryFn: fetchCashFlowStatement
  });

  const { data: annotations = [] } = useQuery({
    queryKey: ['annotations', 'cash_flow_statement'],
    queryFn: () => fetchAnnotationsForPeriod('cash_flow_statement')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => updateCashFlowItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cash-flow'] });
      toast({ title: 'Updated successfully' });
      setEditingCell(null);
    },
    onError: () => {
      toast({ title: 'Update failed', variant: 'destructive' });
    }
  });

  const handleEdit = (id: string, field: string, currentValue: number) => {
    setEditingCell(`${id}-${field}`);
    setEditValue(String(currentValue));
  };

  const handleSave = (id: string, field: string) => {
    updateMutation.mutate({
      id,
      updates: { [field]: parseFloat(editValue) || 0 }
    });
  };

  const formatCurrency = (value: number) => `$${(value / 1000000).toFixed(2)}M`;

  const getAnnotationsForPeriod = (period: string) => {
    return annotations.filter(a => a.period === period);
  };

  if (isLoading) {
    return <Skeleton className="h-[400px] w-full" />;
  }

  if (cashFlowData.length === 0) {
    return (
      <div className="text-center p-12 border rounded-lg">
        <p className="text-muted-foreground">No cash flow data yet</p>
        <p className="text-sm text-muted-foreground mt-1">Upload a file to get started</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Period</TableHead>
            <TableHead className="text-right">Operating Cash Flow</TableHead>
            <TableHead className="text-right">Investing Cash Flow</TableHead>
            <TableHead className="text-right">Financing Cash Flow</TableHead>
            <TableHead className="text-right">Free Cash Flow</TableHead>
            <TableHead className="text-right">Cash Balance</TableHead>
            {onAnnotationClick && <TableHead className="text-center">Notes</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {cashFlowData.map((row) => {
            const fields = ['operating_cash_flow', 'investing_cash_flow', 'financing_cash_flow', 'free_cash_flow', 'cash_balance'];
            const periodAnnotations = getAnnotationsForPeriod(row.period);
            const hasAnnotation = periodAnnotations.length > 0;
            
            return (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.period}</TableCell>
                {fields.map((field) => {
                  const cellKey = `${row.id}-${field}`;
                  const isEditing = editingCell === cellKey;
                  return (
                    <TableCell key={field} className="text-right">
                      {isEditing ? (
                        <div className="flex items-center gap-1 justify-end">
                          <Input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-32 text-right"
                            autoFocus
                          />
                          <Button size="sm" variant="ghost" onClick={() => handleSave(row.id, field)}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingCell(null)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 justify-end">
                          <span>{formatCurrency(row[field as keyof typeof row] as number)}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(row.id, field, row[field as keyof typeof row] as number)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  );
                })}
                {onAnnotationClick && (
                  <TableCell className="text-center">
                    {hasAnnotation ? (
                      <AnnotationTooltip annotations={periodAnnotations}>
                        <PeriodAnnotationButton
                          onClick={() => onAnnotationClick(row.period)}
                          hasAnnotation={true}
                        />
                      </AnnotationTooltip>
                    ) : (
                      <PeriodAnnotationButton
                        onClick={() => onAnnotationClick(row.period)}
                        hasAnnotation={false}
                      />
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
