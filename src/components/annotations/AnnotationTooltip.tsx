import { ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface Annotation {
  id: string;
  note: string;
  tag: string;
  created_at: string;
  color?: string;
}

interface AnnotationTooltipProps {
  annotations: Annotation[];
  children: ReactNode;
}

export const AnnotationTooltip = ({ annotations, children }: AnnotationTooltipProps) => {
  if (annotations.length === 0) return <>{children}</>;

  const tagColors: Record<string, string> = {
    milestone: 'bg-blue-100 text-blue-800',
    issue: 'bg-red-100 text-red-800',
    note: 'bg-yellow-100 text-yellow-800',
    insight: 'bg-green-100 text-green-800',
  };

  return (
    <TooltipProvider>
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>
        <TooltipContent className="max-w-sm p-3">
          <div className="space-y-2">
            {annotations.slice(0, 3).map((annotation) => (
              <div key={annotation.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge className={tagColors[annotation.tag] || 'bg-gray-100 text-gray-800'}>
                    {annotation.tag}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(annotation.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm">{annotation.note}</p>
              </div>
            ))}
            {annotations.length > 3 && (
              <p className="text-xs text-muted-foreground">
                +{annotations.length - 3} more annotation{annotations.length - 3 !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
