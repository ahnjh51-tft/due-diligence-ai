import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface AddCashFlowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => Promise<void>;
}

export const AddCashFlowDialog = ({ open, onOpenChange, onSave }: AddCashFlowDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    period: '',
    period_date: '',
    operating_cash_flow: 0,
    investing_cash_flow: 0,
    financing_cash_flow: 0,
    free_cash_flow: 0,
    cash_balance: 0,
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
        operating_cash_flow: 0,
        investing_cash_flow: 0,
        financing_cash_flow: 0,
        free_cash_flow: 0,
        cash_balance: 0,
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add cash flow entry',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Cash Flow Entry</DialogTitle>
          <DialogDescription>Add a new cash flow statement record</DialogDescription>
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
            <Label htmlFor="operating_cash_flow">Operating Cash Flow</Label>
            <Input
              id="operating_cash_flow"
              type="number"
              value={formData.operating_cash_flow}
              onChange={(e) => setFormData({ ...formData, operating_cash_flow: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="investing_cash_flow">Investing Cash Flow</Label>
            <Input
              id="investing_cash_flow"
              type="number"
              value={formData.investing_cash_flow}
              onChange={(e) => setFormData({ ...formData, investing_cash_flow: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="financing_cash_flow">Financing Cash Flow</Label>
            <Input
              id="financing_cash_flow"
              type="number"
              value={formData.financing_cash_flow}
              onChange={(e) => setFormData({ ...formData, financing_cash_flow: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="free_cash_flow">Free Cash Flow</Label>
            <Input
              id="free_cash_flow"
              type="number"
              value={formData.free_cash_flow}
              onChange={(e) => setFormData({ ...formData, free_cash_flow: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cash_balance">Cash Balance</Label>
            <Input
              id="cash_balance"
              type="number"
              value={formData.cash_balance}
              onChange={(e) => setFormData({ ...formData, cash_balance: parseFloat(e.target.value) || 0 })}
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
