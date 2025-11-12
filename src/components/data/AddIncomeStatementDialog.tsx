import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface AddIncomeStatementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => Promise<void>;
}

export const AddIncomeStatementDialog = ({ open, onOpenChange, onSave }: AddIncomeStatementDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    period: '',
    period_date: '',
    revenue: 0,
    cogs: 0,
    gross_profit: 0,
    operating_expenses: 0,
    operating_income: 0,
    net_income: 0,
  });

  const handleSave = async () => {
    if (!formData.period || !formData.period_date) {
      toast({
        title: 'Missing fields',
        description: 'Period and date are required',
        variant: 'destructive',
      });
      return;
    }

    try {
      await onSave(formData);
      setFormData({
        period: '',
        period_date: '',
        revenue: 0,
        cogs: 0,
        gross_profit: 0,
        operating_expenses: 0,
        operating_income: 0,
        net_income: 0,
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add income statement entry',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Income Statement Entry</DialogTitle>
          <DialogDescription>Add a new income statement record</DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="period">Period *</Label>
            <Input
              id="period"
              placeholder="e.g., 2024 Q1"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="period_date">Date *</Label>
            <Input
              id="period_date"
              type="date"
              value={formData.period_date}
              onChange={(e) => setFormData({ ...formData, period_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="revenue">Revenue</Label>
            <Input
              id="revenue"
              type="number"
              value={formData.revenue}
              onChange={(e) => setFormData({ ...formData, revenue: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cogs">Cost of Goods Sold (COGS)</Label>
            <Input
              id="cogs"
              type="number"
              value={formData.cogs}
              onChange={(e) => setFormData({ ...formData, cogs: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gross_profit">Gross Profit</Label>
            <Input
              id="gross_profit"
              type="number"
              value={formData.gross_profit}
              onChange={(e) => setFormData({ ...formData, gross_profit: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="operating_expenses">Operating Expenses</Label>
            <Input
              id="operating_expenses"
              type="number"
              value={formData.operating_expenses}
              onChange={(e) => setFormData({ ...formData, operating_expenses: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="operating_income">Operating Income</Label>
            <Input
              id="operating_income"
              type="number"
              value={formData.operating_income}
              onChange={(e) => setFormData({ ...formData, operating_income: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="net_income">Net Income</Label>
            <Input
              id="net_income"
              type="number"
              value={formData.net_income}
              onChange={(e) => setFormData({ ...formData, net_income: parseFloat(e.target.value) || 0 })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
