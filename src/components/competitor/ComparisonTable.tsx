import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ComparisonData {
  name: string;
  revenue?: number | null;
  estimated_value?: number | null;
  technology?: string;
  location?: string;
  category?: string;
  description?: string;
}

interface ComparisonTableProps {
  myCompany: ComparisonData | null;
  competitors: ComparisonData[];
}

export const ComparisonTable = ({ myCompany, competitors }: ComparisonTableProps) => {
  const formatCurrency = (value?: number | null) => {
    if (!value) return '-';
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(2)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const metrics = [
    { label: 'Revenue', key: 'revenue' as const, format: formatCurrency },
    { label: 'Estimated Value', key: 'estimated_value' as const, format: formatCurrency },
    { label: 'Technology', key: 'technology' as const },
    { label: 'Location', key: 'location' as const },
    { label: 'Category', key: 'category' as const },
  ];

  const allCompanies = [myCompany, ...competitors].filter(Boolean) as ComparisonData[];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Detailed Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold w-48">Metric</TableHead>
                {allCompanies.map((company, idx) => (
                  <TableHead key={idx} className="font-semibold text-center min-w-48">
                    {company.name}
                    {idx === 0 && myCompany && (
                      <Badge variant="outline" className="ml-2 bg-primary/10 text-primary border-primary text-xs">
                        You
                      </Badge>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.map((metric) => (
                <TableRow key={metric.key}>
                  <TableCell className="font-medium">{metric.label}</TableCell>
                  {allCompanies.map((company, idx) => {
                    const value = company[metric.key];
                    const displayValue = metric.format ? metric.format(value as any) : value || '-';
                    
                    return (
                      <TableCell key={idx} className="text-center">
                        {metric.key === 'technology' && value ? (
                          <div className="flex flex-wrap gap-1 justify-center">
                            {String(value).split(',').map((tech, techIdx) => (
                              <Badge key={techIdx} variant="secondary" className="text-xs">
                                {tech.trim()}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span>{displayValue}</span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Description Section */}
        <div className="mt-8 space-y-6">
          <h3 className="font-semibold text-lg">Company Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allCompanies.map((company, idx) => (
              <Card key={idx} className="border">
                <CardHeader>
                  <CardTitle className="text-base">{company.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {company.description || 'No description available'}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
