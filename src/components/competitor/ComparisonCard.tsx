import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin } from 'lucide-react';

interface ComparisonCardProps {
  name: string;
  logo?: string;
  location?: string;
  status?: string;
  isMyCompany?: boolean;
}

export const ComparisonCard = ({ name, logo, location, status, isMyCompany }: ComparisonCardProps) => {
  return (
    <Card className="border-2">
      <CardContent className="p-6 text-center space-y-4">
        <div className="w-24 h-24 mx-auto rounded-lg overflow-hidden bg-muted flex items-center justify-center">
          {logo ? (
            <img src={logo} alt={name} className="w-full h-full object-cover" />
          ) : (
            <Building2 className="w-12 h-12 text-muted-foreground" />
          )}
        </div>
        
        <div>
          <h3 className="font-semibold text-xl mb-2">{name}</h3>
          {isMyCompany && (
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
              My Company
            </Badge>
          )}
        </div>

        {location && (
          <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{location}</span>
          </div>
        )}

        {status && !isMyCompany && (
          <Badge 
            variant="outline"
            className={
              status === 'sold' ? 'bg-green-50 text-green-700 border-green-200' :
              status === 'seeking' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
              'bg-blue-50 text-blue-700 border-blue-200'
            }
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
};
