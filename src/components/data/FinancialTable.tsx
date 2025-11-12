import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FinancialData } from '@/lib/mockData';
import { Edit2, Check, X } from 'lucide-react';

interface FinancialTableProps {
  data: FinancialData[];
  onUpdate: (period: string, field: keyof FinancialData, value: number) => void;
}

export const FinancialTable = ({ data, onUpdate }: FinancialTableProps) => {
  const [editingCell, setEditingCell] = useState<{ period: string; field: keyof FinancialData } | null>(null);
  const [editValue, setEditValue] = useState('');

  const formatCurrency = (value: number) => `$${(value / 1000000).toFixed(2)}M`;

  const startEdit = (period: string, field: keyof FinancialData, currentValue: number) => {
    setEditingCell({ period, field });
    setEditValue(String(currentValue));
  };

  const saveEdit = () => {
    if (editingCell) {
      const numValue = parseFloat(editValue);
      if (!isNaN(numValue)) {
        onUpdate(editingCell.period, editingCell.field, numValue);
      }
      setEditingCell(null);
    }
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const isEditing = (period: string, field: keyof FinancialData) => {
    return editingCell?.period === period && editingCell?.field === field;
  };

  const renderCell = (period: string, field: keyof FinancialData, value: number) => {
    if (field === 'period') {
      return <span className="font-medium">{value}</span>;
    }

    if (isEditing(period, field)) {
      return (
        <div className="flex items-center gap-1">
          <Input
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="h-8 w-32"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveEdit();
              if (e.key === 'Escape') cancelEdit();
            }}
          />
          <Button size="sm" variant="ghost" onClick={saveEdit}>
            <Check className="w-4 h-4 text-success" />
          </Button>
          <Button size="sm" variant="ghost" onClick={cancelEdit}>
            <X className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-between group">
        <span>{formatCurrency(value)}</span>
        <Button
          size="sm"
          variant="ghost"
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => startEdit(period, field, value)}
        >
          <Edit2 className="w-3 h-3" />
        </Button>
      </div>
    );
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-32">Period</TableHead>
            <TableHead>Revenue</TableHead>
            <TableHead>COGS</TableHead>
            <TableHead>Gross Profit</TableHead>
            <TableHead>OpEx</TableHead>
            <TableHead>Operating Income</TableHead>
            <TableHead>Net Income</TableHead>
            <TableHead>Operating CF</TableHead>
            <TableHead>Free CF</TableHead>
            <TableHead>Cash</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.period}>
              <TableCell className="font-medium">{row.period}</TableCell>
              <TableCell>{renderCell(row.period, 'revenue', row.revenue)}</TableCell>
              <TableCell>{renderCell(row.period, 'cogs', row.cogs)}</TableCell>
              <TableCell>{renderCell(row.period, 'grossProfit', row.grossProfit)}</TableCell>
              <TableCell>{renderCell(row.period, 'operatingExpenses', row.operatingExpenses)}</TableCell>
              <TableCell>{renderCell(row.period, 'operatingIncome', row.operatingIncome)}</TableCell>
              <TableCell>{renderCell(row.period, 'netIncome', row.netIncome)}</TableCell>
              <TableCell>{renderCell(row.period, 'operatingCashFlow', row.operatingCashFlow)}</TableCell>
              <TableCell>{renderCell(row.period, 'freeCashFlow', row.freeCashFlow)}</TableCell>
              <TableCell>{renderCell(row.period, 'cash', row.cash)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
