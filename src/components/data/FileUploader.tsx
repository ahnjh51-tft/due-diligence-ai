import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, File } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FileUploaderProps {
  onFileUpload: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
}

export const FileUploader = ({ 
  onFileUpload, 
  accept = {
    'text/csv': ['.csv'],
    'application/vnd.ms-excel': ['.xls'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
  },
  maxSize = 10485760 // 10MB
}: FileUploaderProps) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false
  });

  return (
    <Card className={cn(
      "border-2 border-dashed transition-colors cursor-pointer",
      isDragActive && "border-primary bg-primary/5",
      isDragReject && "border-destructive bg-destructive/5"
    )}>
      <CardContent className="py-12" {...getRootProps()}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            {isDragActive ? (
              <Upload className="w-8 h-8 text-primary" />
            ) : (
              <FileSpreadsheet className="w-8 h-8 text-primary" />
            )}
          </div>
          
          <div>
            <p className="text-lg font-medium">
              {isDragActive ? 'Drop the file here' : 'Drag & drop your file here'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse
            </p>
          </div>
          
          <div className="text-xs text-muted-foreground">
            <p>Supported formats: Excel (.xlsx, .xls), CSV (.csv)</p>
            <p>Max file size: {(maxSize / 1048576).toFixed(0)}MB</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
