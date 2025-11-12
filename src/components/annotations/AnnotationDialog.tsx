import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Annotation } from '@/lib/types';
import { Trash2 } from 'lucide-react';

interface AnnotationDialogProps {
  open: boolean;
  onClose: () => void;
  annotation?: Annotation;
  chartId: string;
  dataPoint: string;
  onSave: (annotation: Omit<Annotation, 'id' | 'createdAt'>) => void;
  onDelete?: (id: string) => void;
  context?: {
    table_name?: string;
    period?: string;
    metric_name?: string;
  };
}

const tagColors = {
  Event: 'hsl(142, 71%, 45%)',
  Explanation: 'hsl(38, 92%, 50%)',
  'Red Flag': 'hsl(0, 84%, 60%)',
  Milestone: 'hsl(270, 70%, 60%)'
};

export const AnnotationDialog = ({
  open,
  onClose,
  annotation,
  chartId,
  dataPoint,
  onSave,
  onDelete,
  context
}: AnnotationDialogProps) => {
  const [note, setNote] = useState('');
  const [tag, setTag] = useState<'Event' | 'Explanation' | 'Red Flag' | 'Milestone'>('Explanation');

  useEffect(() => {
    if (annotation) {
      setNote(annotation.note);
      setTag(annotation.tag);
    } else {
      setNote('');
      setTag('Explanation');
    }
  }, [annotation, open]);

  const handleSave = () => {
    if (!note.trim()) return;
    
    const annotationData: any = {
      chartId,
      dataPoint,
      note: note.trim(),
      tag,
      color: tagColors[tag]
    };
    
    // Add time-series context if provided
    if (context) {
      annotationData.table_name = context.table_name;
      annotationData.period = context.period;
      annotationData.metric_name = context.metric_name;
    }
    
    onSave(annotationData);
    onClose();
  };

  const handleDelete = () => {
    if (annotation && onDelete) {
      onDelete(annotation.id);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {annotation ? 'Edit Annotation' : 'Add Annotation'}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Data Point: <span className="font-medium text-foreground">{dataPoint}</span>
          </p>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tag</Label>
            <Select value={tag} onValueChange={(v: any) => setTag(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Event">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tagColors.Event }} />
                    Event
                  </div>
                </SelectItem>
                <SelectItem value="Explanation">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tagColors.Explanation }} />
                    Explanation
                  </div>
                </SelectItem>
                <SelectItem value="Red Flag">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tagColors['Red Flag'] }} />
                    Red Flag
                  </div>
                </SelectItem>
                <SelectItem value="Milestone">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tagColors.Milestone }} />
                    Milestone
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Note</Label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add context, explanation, or important details about this data point..."
              rows={6}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <div>
            {annotation && onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!note.trim()}>
              {annotation ? 'Update' : 'Save'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
