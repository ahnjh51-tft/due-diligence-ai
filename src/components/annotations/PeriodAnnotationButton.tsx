import { Button } from '@/components/ui/button';
import { MessageSquare, MessageSquarePlus } from 'lucide-react';

interface PeriodAnnotationButtonProps {
  onClick: () => void;
  hasAnnotation: boolean;
}

export const PeriodAnnotationButton = ({ onClick, hasAnnotation }: PeriodAnnotationButtonProps) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={hasAnnotation ? 'text-primary' : 'text-muted-foreground'}
    >
      {hasAnnotation ? (
        <MessageSquare className="w-4 h-4" />
      ) : (
        <MessageSquarePlus className="w-4 h-4" />
      )}
    </Button>
  );
};
