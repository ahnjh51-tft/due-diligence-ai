import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface AddBalanceSheetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => Promise<void>;
}

export const AddBalanceSheetDialog = ({ open, onOpenChange, onSave }: AddBalanceSheetDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    period: '',
    period_date: '',
    current_assets: 0,
    non_current_assets: 0,
    total_assets: 0,
    current_liabilities: 0,
    non_current_liabilities: 0,
    total_liabilities: 0,
    shareholders_equity: 0,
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
        current_assets: 0,
        non_current_assets: 0,
        total_assets: 0,
        current_liabilities: 0,
        non_current_liabilities: 0,
        total_liabilities: 0,
        shareholders_equity: 0,
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add balance sheet entry',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Balance Sheet Entry</DialogTitle>
          <DialogDescription>Add a new balance sheet record</DialogDescription>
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
            <Label htmlFor="current_assets">Current Assets</Label>
            <Input
              id="current_assets"
              type="number"
              value={formData.current_assets}
              onChange={(e) => setFormData({ ...formData, current_assets: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="non_current_assets">Non-Current Assets</Label>
            <Input
              id="non_current_assets"
              type="number"
              value={formData.non_current_assets}
              onChange={(e) => setFormData({ ...formData, non_current_assets: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="total_assets">Total Assets</Label>
            <Input
              id="total_assets"
              type="number"
              value={formData.total_assets}
              onChange={(e) => setFormData({ ...formData, total_assets: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="current_liabilities">Current Liabilities</Label>
            <Input
              id="current_liabilities"
              type="number"
              value={formData.current_liabilities}
              onChange={(e) => setFormData({ ...formData, current_liabilities: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="non_current_liabilities">Non-Current Liabilities</Label>
            <Input
              id="non_current_liabilities"
              type="number"
              value={formData.non_current_liabilities}
              onChange={(e) => setFormData({ ...formData, non_current_liabilities: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="total_liabilities">Total Liabilities</Label>
            <Input
              id="total_liabilities"
              type="number"
              value={formData.total_liabilities}
              onChange={(e) => setFormData({ ...formData, total_liabilities: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shareholders_equity">Shareholders' Equity</Label>
            <Input
              id="shareholders_equity"
              type="number"
              value={formData.shareholders_equity}
              onChange={(e) => setFormData({ ...formData, shareholders_equity: parseFloat(e.target.value) || 0 })}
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
