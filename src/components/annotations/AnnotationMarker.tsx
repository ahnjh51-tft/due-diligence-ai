import { MessageSquare } from 'lucide-react';
import { Annotation } from '@/lib/types';

interface AnnotationMarkerProps {
  annotation: Annotation;
  onClick: () => void;
}

export const AnnotationMarker = ({ annotation, onClick }: AnnotationMarkerProps) => {
  const getTagColor = () => {
    switch (annotation.tag) {
      case 'Milestone': return 'hsl(270, 70%, 60%)';
      case 'Event': return 'hsl(142, 71%, 45%)';
      case 'Explanation': return 'hsl(38, 92%, 50%)';
      case 'Red Flag': return 'hsl(0, 84%, 60%)';
      default: return 'hsl(220, 9%, 46%)';
    }
  };

  return (
    <div
      onClick={onClick}
      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
      style={{ zIndex: 10 }}
    >
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-125"
        style={{ backgroundColor: getTagColor() }}
      >
        <MessageSquare className="w-3 h-3 text-white" />
      </div>
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-card border border-border rounded-lg p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap max-w-xs z-50">
        <p className="text-xs font-medium">{annotation.tag}</p>
        <p className="text-xs text-muted-foreground truncate">{annotation.note.slice(0, 50)}...</p>
      </div>
    </div>
  );
};
