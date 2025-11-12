import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface AddSegmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => Promise<void>;
}

export const AddSegmentDialog = ({ open, onOpenChange, onSave }: AddSegmentDialogProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    period: '',
    period_date: '',
    revenue: 0,
    growth: 0,
    margin: 0,
  });

  const handleSave = async () => {
    if (!formData.name || !formData.period || !formData.period_date) {
      toast({
        title: 'Missing fields',
        description: 'Name, period, and date are required',
        variant: 'destructive',
      });
      return;
    }

    try {
      await onSave(formData);
      setFormData({
        name: '',
        period: '',
        period_date: '',
        revenue: 0,
        growth: 0,
        margin: 0,
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add segment entry',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Segment Entry</DialogTitle>
          <DialogDescription>Add a new segment record</DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Segment Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Enterprise"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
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
            <Label htmlFor="growth">Growth %</Label>
            <Input
              id="growth"
              type="number"
              step="0.01"
              value={formData.growth}
              onChange={(e) => setFormData({ ...formData, growth: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="margin">Margin %</Label>
            <Input
              id="margin"
              type="number"
              step="0.01"
              value={formData.margin}
              onChange={(e) => setFormData({ ...formData, margin: parseFloat(e.target.value) || 0 })}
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
