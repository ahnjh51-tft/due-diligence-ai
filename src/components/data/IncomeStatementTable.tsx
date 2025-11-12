import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchIncomeStatement, updateIncomeStatementItem, fetchAnnotationsForPeriod } from '@/lib/supabaseData';
import { Pencil, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PeriodAnnotationButton } from '@/components/annotations/PeriodAnnotationButton';
import { AnnotationTooltip } from '@/components/annotations/AnnotationTooltip';

export const IncomeStatementTable = ({ onAnnotationClick }: { onAnnotationClick?: (period: string) => void }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const { data: incomeData = [], isLoading } = useQuery({
    queryKey: ['income-statement'],
    queryFn: fetchIncomeStatement
  });

  const { data: annotations = [] } = useQuery({
    queryKey: ['annotations', 'income_statement'],
    queryFn: () => fetchAnnotationsForPeriod('income_statement')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => updateIncomeStatementItem(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['income-statement'] });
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

  if (incomeData.length === 0) {
    return (
      <div className="text-center p-12 border rounded-lg">
        <p className="text-muted-foreground">No income statement data yet</p>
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
            <TableHead className="text-right">Revenue</TableHead>
            <TableHead className="text-right">COGS</TableHead>
            <TableHead className="text-right">Gross Profit</TableHead>
            <TableHead className="text-right">Operating Expenses</TableHead>
            <TableHead className="text-right">Operating Income</TableHead>
            <TableHead className="text-right">Net Income</TableHead>
            {onAnnotationClick && <TableHead className="text-center">Notes</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {incomeData.map((row) => {
            const fields = ['revenue', 'cogs', 'gross_profit', 'operating_expenses', 'operating_income', 'net_income'];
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
