import { Annotation } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Edit, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AnnotationListProps {
  annotations: Annotation[];
  onEdit: (annotation: Annotation) => void;
  onDelete: (id: string) => void;
}

const tagColors = {
  Event: 'bg-success',
  Explanation: 'bg-warning',
  'Red Flag': 'bg-destructive',
  Milestone: 'bg-primary'
};

export const AnnotationList = ({ annotations, onEdit, onDelete }: AnnotationListProps) => {
  if (annotations.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No annotations yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Click on any data point in charts to add notes
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {annotations.map((annotation) => (
        <Card key={annotation.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge className={tagColors[annotation.tag]}>
                    {annotation.tag}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {annotation.dataPoint}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(annotation.createdAt), { addSuffix: true })}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(annotation)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(annotation.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">{annotation.note}</p>
            <p className="text-xs text-muted-foreground mt-2">
              Chart: {annotation.chartId}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
