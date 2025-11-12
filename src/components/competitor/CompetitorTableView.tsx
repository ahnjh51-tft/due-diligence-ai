import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';

interface Competitor {
  id: string;
  company_name: string;
  location?: string;
  revenue?: number;
  estimated_value?: number;
  sale_price?: number;
  status: string;
  category?: string;
  technology?: string;
}

interface CompetitorTableViewProps {
  competitors: Competitor[];
}

type SortField = 'name' | 'revenue' | 'value' | 'status';
type SortDirection = 'asc' | 'desc';

export const CompetitorTableView = ({ competitors }: CompetitorTableViewProps) => {
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const formatCurrency = (value?: number | null) => {
    if (!value) return 'N/A';
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(2)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedCompetitors = [...competitors].sort((a, b) => {
    let aVal: any;
    let bVal: any;

    switch (sortField) {
      case 'name':
        aVal = a.company_name.toLowerCase();
        bVal = b.company_name.toLowerCase();
        break;
      case 'revenue':
        aVal = a.revenue || 0;
        bVal = b.revenue || 0;
        break;
      case 'value':
        aVal = a.status === 'sold' ? (a.sale_price || 0) : (a.estimated_value || 0);
        bVal = b.status === 'sold' ? (b.sale_price || 0) : (b.estimated_value || 0);
        break;
      case 'status':
        aVal = a.status;
        bVal = b.status;
        break;
      default:
        aVal = a.company_name;
        bVal = b.company_name;
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }: { field: SortField }) => (
    <ArrowUpDown 
      className={`w-4 h-4 ml-1 inline ${sortField === field ? 'text-primary' : 'text-muted-foreground'}`} 
    />
  );

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold cursor-pointer" onClick={() => handleSort('name')}>
              Company Name <SortIcon field="name" />
            </TableHead>
            <TableHead className="font-semibold">Location</TableHead>
            <TableHead className="font-semibold text-right cursor-pointer" onClick={() => handleSort('revenue')}>
              Revenue <SortIcon field="revenue" />
            </TableHead>
            <TableHead className="font-semibold text-right cursor-pointer" onClick={() => handleSort('value')}>
              Valuation <SortIcon field="value" />
            </TableHead>
            <TableHead className="font-semibold cursor-pointer" onClick={() => handleSort('status')}>
              Status <SortIcon field="status" />
            </TableHead>
            <TableHead className="font-semibold">Technology</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedCompetitors.map((competitor) => (
            <TableRow key={competitor.id} className="hover:bg-muted/30 cursor-pointer" onClick={() => navigate(`/competitor-intelligence/${competitor.id}`)}>
              <TableCell className="font-medium">
                {competitor.company_name}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {competitor.location || '-'}
              </TableCell>
              <TableCell className="text-right">
                {competitor.revenue ? (
                  <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold">{formatCurrency(competitor.revenue)}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                {competitor.status === 'sold' ? (
                  <div className="flex items-center justify-end gap-1">
                    <span className="font-semibold text-green-700">{formatCurrency(competitor.sale_price)}</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                      Sold
                    </Badge>
                  </div>
                ) : (
                  <span className="font-semibold">{formatCurrency(competitor.estimated_value)}</span>
                )}
              </TableCell>
              <TableCell>
                <Badge 
                  variant="outline"
                  className={
                    competitor.status === 'sold' ? 'bg-green-50 text-green-700 border-green-200' :
                    competitor.status === 'seeking' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-blue-50 text-blue-700 border-blue-200'
                  }
                >
                  {competitor.status.charAt(0).toUpperCase() + competitor.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                {competitor.technology || '-'}
              </TableCell>
              <TableCell className="text-right">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/competitor-intelligence/${competitor.id}`);
                  }}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
